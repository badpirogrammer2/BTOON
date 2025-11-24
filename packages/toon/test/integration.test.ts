import { describe, test, expect } from 'vitest'
import { encode, decode, encodeBinary, decodeBinary } from '../src'

// ===== INTEGRATION TESTS =====

// Test cross-compatibility between different implementations
describe('TOON & BTOON Integration', () => {
  test('JSON to TOON to BTOON to JSON roundtrip', () => {
    const original = {
      user: {
        id: 12345,
        name: 'Alice Cooper',
        active: true,
        balance: 99.99,
        tags: ['vip', 'premium'],
        settings: {
          theme: 'dark',
          notifications: { email: true, sms: false }
        }
      },
      orders: [
        { id: 'A001', amount: 25.50 },
        { id: 'B002', amount: 15.75 }
      ],
      metadata: { version: '2.0', timestamp: Date.now() }
    }

    // JSON → TOON text format
    const toonString = encode(original, { indent: 2 })
    expect(toonString).toContain('user:')
    expect(toonString).toContain('orders:')
    expect(typeof toonString).toBe('string')

    // TOON text → JSON (verify text format works)
    const fromToon = decode(toonString)
    expect(fromToon).toEqual(original)

    // JSON → BTOON binary format
    const binaryData = encodeBinary(original)
    expect(binaryData).toBeInstanceOf(Uint8Array)
    expect(binaryData.length).toBeGreaterThan(0)

    // BTOON binary → JSON (verify binary format works)
    const fromBinary = decodeBinary(binaryData)
    expect(fromBinary).toEqual(original)

    // Cross-format verification: TOON text and BTOON binary should produce same result
    expect(fromToon).toEqual(fromBinary)
  })

  test('complex nested data structures', () => {
    const complexData = {
      application: {
        name: 'DataProcessor',
        version: '3.1.4',
        config: {
          database: {
            host: 'localhost',
            port: 5432,
            credentials: {
              username: 'admin',
              password: 'secret123' // This will be handled securely in real apps
            },
            ssl: {
              enabled: true,
              ca: '/path/to/ca.crt',
              cert: '/path/to/client.crt',
              key: '/path/to/client.key'
            }
          },
          features: {
            authentication: true,
            authorization: {
              enabled: true,
              policies: [
                { name: 'admin_only', roles: ['admin'] },
                { name: 'user_access', roles: ['user', 'premium'] },
                { name: 'public_read', roles: ['*'] }
              ]
            },
            caching: {
              enabled: true,
              ttl: 3600,
              strategy: 'LRU',
              maxSize: 1048576
            },
            logging: {
              level: 'INFO',
              outputs: ['console', 'file', 'remote'],
              format: 'json',
              rotation: {
                maxSize: '100m',
                maxFiles: 10
              }
            }
          },
          integrations: [
            {
              name: 'stripe',
              apiKey: 'sk_test_...',
              enabled: true,
              config: {
                webhookSecret: 'whsec_...',
                retryAttempts: 3
              }
            },
            {
              name: 'sendgrid',
              apiKey: 'SG...',
              enabled: false
            }
          ]
        },
        metrics: {
          uptime: 86400, // seconds
          totalRequests: 1574923,
          errorRate: 0.0003,
          performance: {
            avgResponseTime: 45.2, // milliseconds
            p95ResponseTime: 120.5,
            p99ResponseTime: 250.0,
            throughput: {
              current: 1250, // requests per minute
              peak: 1850,
              sustained: 1000
            }
          },
          memory: {
            used: 512,     // MB
            total: 1024,   // MB
            gcCycles: 1247,
            heapGrowth: 'moderate'
          },
          cache: {
            hits: 89234,
            misses: 15678,
            hitRatio: 0.851,
            evictionCount: 234
          }
        }
      },
      users: [
        {
          id: 1,
          profile: {
            name: 'John Doe',
            email: 'john@example.com',
            verified: true,
            preferences: {
              theme: 'dark',
              language: 'en',
              timezone: 'UTC-8',
              notifications: {
                email: true,
                push: false,
                sms: false
              }
            }
          },
          stats: {
            signUpDate: '2023-01-15',
            lastLogin: '2024-12-23T10:30:00Z',
            totalSessions: 247,
            devices: ['desktop', 'mobile', 'tablet']
          }
        },
        {
          id: 2,
          profile: {
            name: 'Jane Smith',
            email: 'jane@example.com',
            verified: true
          },
          stats: {
            signUpDate: '2023-03-08',
            lastLogin: '2024-12-22T15:45:00Z',
            totalSessions: 189,
            devices: ['mobile', 'desktop']
          }
        }
      ],
      system: {
        environment: 'production',
        region: 'us-west-2',
        cluster: 'app-main',
        instances: [
          { id: 'i-123', status: 'running', az: 'us-west-2a', type: 'c5.large' },
          { id: 'i-456', status: 'running', az: 'us-west-2b', type: 'c5.large' },
          { id: 'i-789', status: 'stopped', az: 'us-west-2c', type: 'c5.xlarge' }
        ],
        database: {
          primary: 'db-main.cluster-ro.us-west-2.rds.amazonaws.com',
          replicas: [
            'db-replica-1.cluster-ro.us-west-2.rds.amazonaws.com',
            'db-replica-2.cluster-ro.us-west-2.rds.amazonaws.com'
          ],
          health: {
            status: 'healthy',
            latency: 125, // milliseconds
            connections: {
              active: 45,
              idle: 12,
              max: 100
            }
          }
        }
      }
    }

    // Test full serialization cycle
    const toonText = encode(complexData, { indent: 2 })
    expect(toonText.length).toBeGreaterThan(1000)

    const toonToJson = decode(toonText)
    expect(toonToJson).toEqual(complexData)

    const binaryForm = encodeBinary(complexData)
    expect(binaryForm.length).toBeGreaterThan(1000)

    const binaryToJson = decodeBinary(binaryForm)
    expect(binaryToJson).toEqual(complexData)

    // Ensure both formats produce identical results
    expect(toonToJson).toEqual(binaryToJson)

    // Verify specific nested access works
    expect((binaryToJson as any).application.metrics.performance.throughput.current).toBe(1250)
    expect((toonToJson as any).users[0].profile.preferences.notifications.email).toBe(true)
  })

  test('performance comparison: TOON vs BTOON', () => {
    const testData = Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      name: `user_${i}`,
      email: `user${i}@example.com`,
      scores: [Math.random() * 100, Math.random() * 100, Math.random() * 100],
      metadata: {
        created: Date.now(),
        tags: [`tag${i % 10}`, `group${i % 5}`],
        active: i % 2 === 0
      }
    }))

    // Measure TOON text format
    const toonStart = performance.now()
    const toonString = encode(testData, { indent: 0 })
    const encodeToonTime = performance.now() - toonStart

    const decodeToonTime = performance.now()
    const fromToon = decode(toonString)
    const totalToonTime = performance.now() - decodeToonTime + encodeToonTime

    // Measure BTOON binary format
    const binaryStart = performance.now()
    const binaryData = encodeBinary(testData)
    const encodeBinaryTime = performance.now() - binaryStart

    const decodeBinaryTime = performance.now()
    const fromBinary = decodeBinary(binaryData)
    const totalBinaryTime = performance.now() - decodeBinaryTime + encodeBinaryTime

    // Verify results are equivalent
    expect(fromToon).toEqual(testData)
    expect(fromBinary).toEqual(testData)

    // Performance expectations (binary should be faster)
    expect(totalBinaryTime).toBeLessThanOrEqual(totalToonTime * 1.5) // At worst, 50% slower than TOON
    expect(binaryData.length).toBeLessThan(toonString.length) // Binary should be smaller

    console.log(`
    Performance Test Results (1000 objects):
    TOON Text:   ${encodeToonTime.toFixed(2)}ms encode, ${toonString.length} bytes
    BTOON Binary: ${encodeBinaryTime.toFixed(2)}ms encode, ${binaryData.length} bytes
    Size ratio:  ${(binaryData.length / toonString.length).toFixed(2)}x smaller
    Speed ratio: ${(totalBinaryTime / totalToonTime).toFixed(2)}x ${totalBinaryTime < totalToonTime ? 'faster' : 'slower'}
    `)
  })

  test('edge case handling', () => {
    const edgeCases = [
      // Empty objects and arrays
      {}, [],

      // Null and undefined handling
      { nullKey: null, undefinedKey: null },

      // Special numbers
      {
        infinity: Number.POSITIVE_INFINITY,
        negInfinity: Number.NEGATIVE_INFINITY,
        nan: Number.NaN,
        maxSafe: Number.MAX_SAFE_INTEGER,
        minSafe: Number.MIN_SAFE_INTEGER
      },

      // Unicode characters
      {
        emojis: '🚀✨🎉🔥',
        accented: 'ñáéíóú',
        chinese: '你好世界',
        mixedUnicode: 'Hello 世界 🌍'
      },

      // Very deep nesting
      { a: { b: { c: { d: { e: { f: { g: { h: { i: { j: 'deep' } } } } } } } } } } },

      // Large arrays
      Array.from({ length: 10000 }, (_, i) => ({ index: i, value: `item_${i}` }))
    ]

    edgeCases.forEach((testCase, index) => {
      console.log(`Testing edge case #${index}:`, JSON.stringify(testCase).substring(0, 100))

      // TOON roundtrip
      const toonString = encode(testCase)
      const fromToon = decode(toonString)
      expect(fromToon).toEqual(testCase)

      // BTOON roundtrip
      const binaryData = encodeBinary(testCase)
      const fromBinary = decodeBinary(binaryData)
      expect(fromBinary).toEqual(testCase)

      // Cross-format consistency
      expect(fromToon).toEqual(fromBinary)
    })
  })

  test('data type preservation across formats', () => {
    const testData = {
      primitives: {
        string: 'hello world',
        number: 42,
        float: 3.14159,
        boolean: true,
        null: null
      },
      collections: {
        emptyArray: [],
        numberArray: [1, 2, 3, 4, 5],
        stringArray: ['a', 'b', 'c'],
        mixedArray: [1, 'hello', true, null, 3.14],
        emptyObject: {},
        simpleObject: { key: 'value', num: 123 },
        nestedObject: {
          level1: {
            level2: {
              array: [1, 2, { nested: 'value' }]
            }
          }
        }
      }
    }

    // Test multiple roundtrips
    let currentData = testData

    for (let i = 0; i < 3; i++) {
      // TOON -> BTOON
      const toonText = encode(currentData)
      const fromToon = decode(toonText)

      const binaryData = encodeBinary(fromToon)
      const fromBinary = decodeBinary(binaryData)

      // Verify all types preserved
      expect(fromBinary).toEqual(currentData)
      expect(typeof fromBinary.primitives.string).toBe('string')
      expect(typeof fromBinary.primitives.number).toBe('number')
      expect(typeof fromBinary.primitives.float).toBe('number')
      expect(typeof fromBinary.primitives.boolean).toBe('boolean')
      expect(fromBinary.primitives.null).toBe(null)

      expect(Array.isArray(fromBinary.collections.numberArray)).toBe(true)
      expect(Array.isArray(fromBinary.collections.mixedArray)).toBe(true)
      expect(typeof fromBinary.collections.simpleObject).toBe('object')

      currentData = fromBinary as typeof testData
    }

    // Final verification that data integrity is maintained
    expect(currentData).toEqual(testData)
  })
})
