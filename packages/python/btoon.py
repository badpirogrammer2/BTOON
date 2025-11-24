"""BTOON (Binary Token-Oriented Object Notation) Python implementation

A binary format for JSON data that is language-independent and compact.
"""

import struct


def encode(data):
    """Encode Python data to BTOON binary format

    Args:
        data: Any JSON-serializable Python data

    Returns:
        bytes: BTOON encoded binary data
    """
    return bytes(_encode_value(data))


def _encode_value(value):
    if value is None:
        return [0x00]
    elif value is False:
        return [0x10]
    elif value is True:
        return [0x11]
    elif isinstance(value, int):
        # Use int32 if in range, otherwise float64
        if -2147483648 <= value <= 2147483647:
            return [0x12] + list(struct.pack('>i', value))
        else:
            return [0x13] + list(struct.pack('>d', float(value)))
    elif isinstance(value, float):
        return [0x13] + list(struct.pack('>d', value))
    elif isinstance(value, str):
        utf8 = value.encode('utf-8')
        length = len(utf8)
        return [0x20] + list(struct.pack('>I', length)) + list(utf8)
    elif isinstance(value, list):
        encoded_items = []
        for item in value:
            encoded_items.extend(_encode_value(item))
        length_bytes = list(struct.pack('>I', len(value)))
        return [0x30] + length_bytes + encoded_items
    elif isinstance(value, dict):
        encoded_items = []
        for key, val in value.items():
            encoded_items.extend(_encode_value(key))  # key as string
            encoded_items.extend(_encode_value(val))
        count_bytes = list(struct.pack('>I', len(value)))
        return [0x40] + count_bytes + encoded_items
    else:
        raise ValueError(f"Unsupported data type: {type(value)}")


def decode(data):
    """Decode BTOON binary format to Python data

    Args:
        data: BTOON binary data as bytes or bytearray

    Returns:
        Decoded Python data (dict, list, primitives)
    """
    reader = BinaryReader(data)
    return _decode_value(reader)


class BinaryReader:
    def __init__(self, data):
        self.data = data
        self.offset = 0

    def read_byte(self):
        if self.offset >= len(self.data):
            raise ValueError("Unexpected end of data")
        byte = self.data[self.offset]
        self.offset += 1
        return byte

    def read_int32(self):
        if self.offset + 4 > len(self.data):
            raise ValueError("Unexpected end of data")
        value = struct.unpack('>i', self.data[self.offset:self.offset + 4])[0]
        self.offset += 4
        return value

    def read_uint32(self):
        if self.offset + 4 > len(self.data):
            raise ValueError("Unexpected end of data")
        value = struct.unpack('>I', self.data[self.offset:self.offset + 4])[0]
        self.offset += 4
        return value

    def read_float64(self):
        if self.offset + 8 > len(self.data):
            raise ValueError("Unexpected end of data")
        value = struct.unpack('>d', self.data[self.offset:self.offset + 8])[0]
        self.offset += 8
        return value

    def read_string(self):
        length = self.read_uint32()
        if self.offset + length > len(self.data):
            raise ValueError("Unexpected end of data")
        string_bytes = self.data[self.offset:self.offset + length]
        self.offset += length
        return string_bytes.decode('utf-8')


def _decode_value(reader):
    type_byte = reader.read_byte()
    if type_byte == 0x00:
        return None
    elif type_byte == 0x10:
        return False
    elif type_byte == 0x11:
        return True
    elif type_byte == 0x12:
        return reader.read_int32()
    elif type_byte == 0x13:
        return reader.read_float64()
    elif type_byte == 0x20:
        return reader.read_string()
    elif type_byte == 0x30:
        length = reader.read_uint32()
        array = []
        for _ in range(length):
            array.append(_decode_value(reader))
        return array
    elif type_byte == 0x40:
        count = reader.read_uint32()
        obj = {}
        for _ in range(count):
            key = _decode_value(reader)  # should be string
            value = _decode_value(reader)
            obj[key] = value
        return obj
    else:
        raise ValueError(f"Unknown type byte: {type_byte:#04x}")
