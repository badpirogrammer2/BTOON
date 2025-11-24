function toBytes32(v: number): number[] {
  return [
    v & 255,
    (v >> 8) & 255,
    (v >> 16) & 255,
    (v >> 24) & 255
  ]
}

function toBytes64(v: number): number[] {
  const buf = new ArrayBuffer(8)
  new DataView(buf).setFloat64(0, v, false) // big endian
  return Array.from(new Uint8Array(buf))
}

export function encodeBinaryValue(value: unknown): number[] {
  if (value === null) return [0x00]
  if (value === false) return [0x10]
  if (value === true) return [0x11]
  if (typeof value === 'number') {
    if (Number.isInteger(value) && value >= -2147483648 && value <= 2147483647) {
      return [0x12, ...toBytes32(value)]
    } else {
      return [0x13, ...toBytes64(value)]
    }
  }
  if (typeof value === 'string') {
    const utf8 = new TextEncoder().encode(value)
    const length = utf8.length
    return [0x20, ...toBytes32(length), ...utf8]
  }
  if (Array.isArray(value)) {
    const encodedItems: number[] = []
    for (const item of value) {
      encodedItems.push(...encodeBinaryValue(item))
    }
    return [0x30, ...toBytes32(value.length), ...encodedItems]
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as any)
    const encoded: number[] = []
    for (const [key, val] of entries) {
      encoded.push(...encodeBinaryValue(key))
      encoded.push(...encodeBinaryValue(val))
    }
    return [0x40, ...toBytes32(entries.length), ...encoded]
  }
  throw new Error(`Unsupported value type: ${typeof value}`)
}
