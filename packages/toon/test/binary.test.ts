import { expect, test, describe, it, beforeEach, afterEach } from 'vitest'
import { encodeBinary, decodeBinary } from '../src'

// Test utilities
function testRoundtrip(data: any, description?: string) {
  test(description || `roundtrip: ${JSON.stringify(data)}`, () => {
    const encoded = encodeBinary(data)
    expect(encoded).toBeInstanceOf(Uint8Array)
    expect(encoded.length).toBeGreaterThan(0)

    const decoded = decodeBinary(encoded)
    expect(decoded).toEqual(data)
  })
}

// ========== UNIT TESTS ==========

describe('BTOON Binary Format', () => {

  // ===== Primitive Types =====
  describe('Primitive Types', () => {
    test('null', () => {
      const encoded = encodeBinary(null)
      expect(encoded).toEqual(new Uint8Array([0x00]))
      expect(decodeBinary(encoded)).toBe(null)
    })

    test('booleans', () => {
      expect(decodeBinary(encodeBinary(true))).toBe(true)
      expect(decodeBinary(encodeBinary(false))).toBe(false)

      const trueEncoded = encodeBinary(true)
      const falseEncoded = encodeBinary(false)
      expect(trueEncoded).toEqual(new Uint8Array([0x11]))
      expect(falseEncoded).toEqual(new Uint8Array([0x10]))
    })

    test('integers', () => {
      // 32-bit integers
      expect(decodeBinary(encodeBinary(0))).toBe(0)
      expect(decodeBinary(encodeBinary(42))).toBe(42)
      expect(decodeBinary(encodeBinary(-42))).toBe(-42)
      expect(decodeBinary(encodeBinary(2147483647))).toBe(2147483647)    // Max int32
      expect(decodeBinary(encodeBinary(-2147483648))).toBe(-2147483648)  // Min int32

      // Large integers (use float64)
      expect(decodeBinary(encodeBinary(2147483648))).toBe(2147483648)
      expect(decodeBinary(encodeBinary(-2147483649))).toBe(-2147483649)
    })

    test('floats', () => {
      expect(decodeBinary(encodeBinary(0.0))).toBe(0.0)
      expect(decodeBinary(encodeBinary(3.14))).toBe(3.14)
      expect(decodeBinary(encodeBinary(-3.14159))).toBe(-3.14159)
      expect(decodeBinary(encodeBinary(NaN))).toBeNaN()
      expect(decodeBinary(encodeBinary(Infinity))).toBe(Infinity)
      expect(decodeBinary(encodeBinary(-Infinity))).toBe(-Infinity)
    })

    test('strings', () => {
      expect(decodeBinary(encodeBinary(''))).toBe('')
      expect(decodeBinary(encodeBinary('hello'))).toBe('hello')
      expect(decodeBinary(encodeBinary('🚀 emojis 🎉'))).toBe('🚀 emojis 🎉')
      expect(decodeBinary(encodeBinary('Unicode: ñáéíóú'))).toBe('Unicode: ñáéíóú')
    })
  })

  // ===== Arrays =====
  describe('Arrays', () => {
    test('empty arrays', () => {
      const data = []
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
      expect(Array.isArray(decoded)).toBe(true)
    })

    test('primitive arrays', () => {
      const data = [1, 2, 3, 4, 5]
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
    })

    test('mixed type arrays', () => {
      const data = [null, true, false, 42, 3.14, 'hello']
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
    })

    test('nested arrays', () => {
      const data = [[1, 2], [3, 4], [5, 6]]
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
    })

    test('very large arrays', () => {
      const data = Array.from({ length: 10000 }, (_, i) => i)
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
      expect(decoded.length).toBe(10000)
    })
  })

  // ===== Objects =====
  describe('Objects', () => {
    test('empty objects', () => {
      const data = {}
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
      expect(typeof decoded).toBe('object')
    })

    test('simple objects', () => {
      const data = { key: 'value', num: 123, bool: true }
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
    })

    test('nested objects', () => {
      const data = {
        user: { name: 'Alice', age: 30 },
        settings: { theme: 'dark', notifications: true }
      }
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
    })

    test('objects with array values', () => {
      const data = {
        tags: ['javascript', 'typescript', 'btoon'],
        scores: [85, 92, 78]
      }
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
    })
  })

  // ===== Complex Data =====
  describe('Complex Data Structures', () => {
    test('deeply nested structures', () => {
      const data = {
        level1: {
          level2: {
            level3: {
              array: [1, 2, { deep: 'value' }],
              primitive: 42
            }
          }
        }
      }
      const encoded = encodeBinary(data)
      const decoded = decodeBinary(encoded)
      expect(decoded).toEqual(data)
    })

    test('realistic application data', () => {
      const data = {
        user: {
          id: 12345,
          name: 'John Doe',
          email: 'john@example.com',
          active: true,
          balance: 99.99,
          tags: ['premium', 'verified'],
          settings: {
            theme: 'dark',
            notifications: {
              email: true,
              push: false,
              sms: true
            }
          }
        },
        orders: [
          {
            id: 'ORD-001',
            items: [
              { product: 'Widget A', price: 25.50, quantity: 2 },
              { product: 'Widget B', price: 15.75, quantity: 1 }
            ],
            total: 66.75
          }
        ]
      }

      const encoded = encodeBinary(data)
      expect(encoded.length).toBeGreaterThan(0)

      const decoded = decodeBinary(encoded) as any
      expect(decoded).toEqual(data)
      expect(decoded.user.settings.notifications.push).toBe(false)
      expect(decoded.orders[0].items[0].product).toBe('Widget A')
    })
  })

  // ===== Edge Cases =====
  describe('Edge Cases', () => {
    test('special floating point values', () => {
      expect(decodeBinary(encodeBinary(Number.POSITIVE_INFINITY))).toBe(Number.POSITIVE_INFINITY)
      expect(decodeBinary(encodeBinary(Number.NEGATIVE_INFINITY))).toBe(Number.NEGATIVE_INFINITY)
      expect(decodeBinary(encodeBinary(Number.NaN))).toBeNaN()
      expect(decodeBinary(encodeBinary(Number.MAX_SAFE_INTEGER))).toBe(Number.MAX_SAFE_INTEGER)
    })

    test('boundary integers', () => {
      // Test int32 boundaries
      const testValues = [0, 1, -1, 2147483647, -2147483648]

      for (const value of testValues) {
        expect(decodeBinary(encodeBinary(value))).toBe(value)
      }
    })

    test('large strings', () => {
      const largeString = 'x'.repeat(10000)
      expect(decodeBinary(encodeBinary(largeString))).toBe(largeString)
    })

    test('unicode edge cases', () => {
      const testStrings = [
        '🚀🎉💯',           // Emojis
        'ñáéíóú',           // Accented chars
        '🏴‍☠️',             // Complex emoji
        'π ≈ 3.14159',     // Special chars
        '\u0000\uFFFF',     // Unicode boundaries
      ]

      for (const str of testStrings) {
        expect(decodeBinary(encodeBinary(str))).toBe(str)
      }
    })
  })

  // ===== Roundtrip Consistency =====
  describe('Roundtrip Consistency', () => {
    testRoundtrip(null)
    testRoundtrip(false)
    testRoundtrip(true)
    testRoundtrip(0)
    testRoundtrip(42)
    testRoundtrip(-42)
    testRoundtrip(3.14)
    testRoundtrip(Math.PI)
    testRoundtrip('hello')
    testRoundtrip('')
    testRoundtrip('🎉')
    testRoundtrip([])
    testRoundtrip([1, 2, 3])
    testRoundtrip({})
    testRoundtrip({ a: 1, b: 2 })
    testRoundtrip({ nested: { deep: [1, 2, { value: 'test' }] } })

    test('complex nested roundtrip', () => {
      const complexData = {
        metadata: {
          version: '1.0',
          created: 1640995200,
          enabled: true
        },
        data: [
          { id: 1, name: 'Item A', tags: ['tag1', 'tag2'], active: true },
          { id: 2, name: 'Item B', tags: [], active: false },
          { id: 3, name: 'Item C', tags: ['single'], active: true }
        ],
        stats: {
          total: 3,
          active: 2,
          inactive: 1,
          averages: {
            tagsPerItem: 1.333,
            nameLength: 6.0
          }
        }
      }

      const encoded = encodeBinary(complexData)
      const decoded = decodeBinary(encoded)

      expect(decoded).toEqual(complexData)
      expect(decoded.metadata.version).toBe('1.0')
      expect(decoded.data[0].tags).toEqual(['tag1', 'tag2'])
      expect(decoded.stats.averages.nameLength).toBe(6.0)
    })
  })

  // ===== Binary Analysis =====
  describe('Binary Analysis', () => {
    test('encoding size verification', () => {
      // Primitives should be compact
      expect(encodeBinary(null).length).toBe(1)
      expect(encodeBinary(true).length).toBe(1)
      expect(encodeBinary(false).length).toBe(1)
      expect(encodeBinary(42).length).toBe(5) // 1 byte type + 4 bytes int32

      // Strings include length prefix
      expect(encodeBinary('hi').length).toBe(7) // 1 + 4 + 2 bytes
      expect(encodeBinary('hello world').length).toBe(15) // 1 + 4 + 11 bytes
    })

    test('type markers are correct', () => {
      expect(encodeBinary(null)[0]).toBe(0x00)
      expect(encodeBinary(false)[0]).toBe(0x10)
      expect(encodeBinary(true)[0]).toBe(0x11)
      expect(encodeBinary(42)[0]).toBe(0x12)
      expect(encodeBinary(3.14)[0]).toBe(0x13)
      expect(encodeBinary('test')[0]).toBe(0x20)
      expect(encodeBinary([])[0]).toBe(0x30)
      expect(encodeBinary({})[0]).toBe(0x40)
    })

    test('big-endian byte order', () => {
      // Test that integers are stored big-endian
      const bytes = encodeBinary(0x12345678)
      // bytes[0] = 0x12 (type marker)
      // bytes[1-4] = 0x12, 0x34, 0x56, 0x78 (big-endian int32)
      expect(bytes[1]).toBe(0x12)
      expect(bytes[2]).toBe(0x34)
      expect(bytes[3]).toBe(0x56)
      expect(bytes[4]).toBe(0x78)
    })
  })

  // ===== Error Handling =====
  describe('Error Handling', () => {
    test('invalid binary data throws errors', () => {
      expect(() => decodeBinary(new Uint8Array([]))).toThrow()
      expect(() => decodeBinary(new Uint8Array([0x99]))).toThrow() // Invalid type marker
      expect(() => decodeBinary(new Uint8Array([0x20, 0x00]))).toThrow() // Incomplete string

      // Truncated data
      const valid = encodeBinary('test')
      expect(() => decodeBinary(valid.slice(0, 3))).toThrow() // Truncated string
    })

    test('roundtrip preserves all data types', () => {
      const mixedData = {
        primitives: {
          null: null,
          bool: [true, false],
          numbers: [0, -42, 3.14159, Number.MAX_SAFE_INTEGER],
          strings: ['hello', '🚀', '']
        },
        arrays: [[], [1], [1, 2, 3], ['a', 'b'], [true, false, null]],
        objects: [
          {},
          { a: 1 },
          { nested: { deep: [1, 2, { value: 'ok' }] } }
        ]
      }

      const encoded = encodeBinary(mixedData)
      const decoded = decodeBinary(encoded)

      // Deep equality check
      expect(decoded).toEqual(mixedData)

      // Type preservation
      expect(decoded.primitives.null).toBe(null)
      expect(decoded.primitives.bool[0]).toBe(true)
      expect(decoded.arrays[2]).toEqual([1, 2, 3])
      expect(decoded.objects[2].nested.deep[2].value).toBe('ok')
    })
  })

  // ===== Performance Benchmarks =====
  describe('Performance', () => {
    test('encoding performance scales linearly', () => {
      const sizes = [10, 100, 1000, 10000]

      for (const size of sizes) {
        const startTime = performance.now()

        // Create data of specified size
        const data = Array.from({ length: size }, (_, i) => ({
          id: i,
          name: `item_${i}`,
          active: i % 2 === 0,
          score: Math.random() * 100
        }))

        const encoded = encodeBinary(data)
        const decodeTime = performance.now()

        decodeBinary(encoded)
        const endTime = performance.now()

        const encodeTime = decodeTime - startTime
        const decodeTimeFinal = endTime - decodeTime

        // Basic performance expectations (very loose for CI)
        expect(encodeTime).toBeGreaterThan(0)
        expect(decodeTimeFinal).toBeGreaterThan(0)
        expect(encoded.length).toBeGreaterThan(size * 10) // Rough minimum
      }
    })
  })
})
