# BTOON Python Binding

Python implementation of BTOON (Binary Token-Oriented Object Notation) that follows the BTOON specification.

## Features

- Full BTOON binary format support
- Compatible with the official specification
- Pure Python implementation (no dependencies)
- Supports all JSON data types

## Installation

```bash
pip install btoon-python
```

## Usage

```python
import btoon

# Encode Python data to BTOON binary
data = {"name": "Alice", "age": 30, "scores": [1.0, 2.5, 3.8]}
binary = btoon.encode(data)

# Decode BTOON binary to Python data
decoded = btoon.decode(binary)
print(decoded)  # {'name': 'Alice', 'age': 30, 'scores': [1.0, 2.5, 3.8]}
```

## Binary Format Specification

BTOON uses a simple type-based binary format:

| Type | Byte Marker | Format |
|------|-------------|--------|
| null | 0x00 | - |
| false | 0x10 | - |
| true | 0x11 | - |
| int32 | 0x12 | 4 bytes big-endian |
| float64 | 0x13 | 8 bytes big-endian |
| string | 0x20 | length (u32) + utf8 bytes |
| array | 0x30 | length (u32) + items |
| object | 0x40 | count (u32) + key-value pairs |

## Cross-Language Compatibility

Since BTOON is a binary specification, data encoded in any language can be decoded in any other language. This allows seamless data interchange between Python, JavaScript, Rust, Go, and other languages.
