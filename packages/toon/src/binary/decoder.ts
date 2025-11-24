import type { JsonValue } from '../types'

class BinaryReader {
  data: Uint8Array
  offset: number

  constructor(data: Uint8Array) {
    this.data = data
    this.offset = 0
  }

  readUint8(): number {
    if (this.offset >= this.data.length) throw new Error('Unexpected end of data')
    return this.data[this.offset++]
  }

  readUint32(): number {
    const b1 = this.readUint8()
    const b2 = this.readUint8()
    const b3 = this.readUint8()
    const b4 = this.readUint8()
    return (b4 << 24) | (b3 << 16) | (b2 << 8) | b1
  }

  readFloat64(): number {
    const buf = new ArrayBuffer(8)
    const view = new Uint8Array(buf)
    for (let i = 0; i < 8; i++) {
      view[i] = this.readUint8()
    }
    return new DataView(buf).getFloat64(0, false) // big endian
  }

  readString(): string {
    const length = this.readUint32()
    const bytes = this.data.slice(this.offset, this.offset + length)
    this.offset += length
    return new TextDecoder('utf-8').decode(bytes)
  }
}

export function decodeBinaryValue(reader: BinaryReader): JsonValue {
  const type = reader.readUint8()
  switch (type) {
    case 0x00: return null
    case 0x10: return false
    case 0x11: return true
    case 0x12:
      const int = reader.readUint32()
      return int > 0x7FFFFFFF ? int - 0x100000000 : int // signed
    case 0x13:
      return reader.readFloat64()
    case 0x20:
      return reader.readString()
    case 0x30: {
      const length = reader.readUint32()
      const array: JsonValue[] = []
      for (let i = 0; i < length; i++) {
        array.push(decodeBinaryValue(reader))
      }
      return array
    }
    case 0x40: {
      const count = reader.readUint32()
      const obj: any = {}
      for (let i = 0; i < count; i++) {
        const key = decodeBinaryValue(reader) as string
        const value = decodeBinaryValue(reader)
        obj[key] = value
      }
      return obj
    }
    default:
      throw new Error(`Unknown type byte: ${type}`)
  }
}

export function decodeBinaryBuffer(buffer: Uint8Array): JsonValue {
  const reader = new BinaryReader(buffer)
  return decodeBinaryValue(reader)
}
