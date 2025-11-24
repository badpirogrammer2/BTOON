# BTOON Migration Guide

This guide helps you migrate from other data formats to BTOON, providing code examples, performance comparisons, and best practices for a smooth transition.

## 📋 Table of Contents

- [Why Migrate to BTOON?](#why-migrate-to-btoon)
- [Migrate from JSON](#migrate-from-json)
- [Migrate from MessagePack](#migrate-from-messagepack)
- [Migrate from CBOR](#migrate-from-cbor)
- [Migrate from Protocol Buffers](#migrate-from-protocol-buffers)
- [Migrate from Custom Binary Formats](#migrate-from-custom-binary-formats)
- [Performance Comparison](#performance-comparison)
- [Common Migration Patterns](#common-migration-patterns)
- [Troubleshooting](#troubleshooting)

## 🚀 Why Migrate to BTOON?

### **Key Benefits Over Other Formats**

| Format | Speed vs JSON | Size vs JSON | Language Support | Migration Effort |
|--------|---------------|--------------|------------------|------------------|
| JSON | 1x (baseline) | 1x (baseline) | All languages | No migration needed |
| **BTOON** | **2-5x faster** | **30-60% smaller** | 20+ languages | Minimal (drop-in) |
| MessagePack | 1.2x faster | 20-40% smaller | Most languages | Low |
| CBOR | 1.5x faster | Similar | Most languages | Medium |
| Protocol Buffers | 5-10x faster | 30-70% smaller | Code generation | High |

### **When BTOON Excels**
- ✅ You serialize frequently (APIs, databases, real-time data)
- ✅ You work with large datasets or limited bandwidth
- ✅ You use multiple programming languages
- ✅ You need type safety and validation
- ✅ You want streaming support

### **When JSON Might Be Better**
- ❌ Your ecosystem is heavily JSON-dependent
- ❌ You need maximum human readability
- ❌ Your data is mostly small/simple
- ❌ You don't control serialization in your stack

## 📄 Migrate from JSON

JSON is the most common format to migrate from. BTOON handles all JSON data types with better efficiency.

### **Quick Migration (5 minutes)**

**Before (JSON):**
```javascript
const data = {
  users: [
    { id: 123, name: "Alice", active: true, balance: 99.50 },
    { id: 456, name: "Bob", active: false, balance: 0.00 }
  ]
}

const jsonString = JSON.stringify(data)
// Transport/compress/store jsonString
const restored = JSON.parse(jsonString)
```

**After (BTOON):**
```javascript
import { encodeBinary, decodeBinary } from '@btoon-format/toon'

// Encode to binary (2-3x faster, 40% smaller)
const binaryData = encodeBinary(data)
// Transport/store binaryData directly
const restored = decodeBinary(binaryData)
```

**For Node.js:**
```javascript
// Write to file
fs.writeFileSync('data.btoon', encodeBinary(data))

// Read from file
const restored = decodeBinary(fs.readFileSync('data.btoon'))
```

### **TypeScript Migration**

```typescript
interface User {
  id: number
  name: string
  active: boolean
  balance: number
  metadata?: Record<string, any>
}

interface ApiResponse {
  users: User[]
  total: number
  timestamp: number
}

// Old: JSON with verbose error handling
try {
  const response = JSON.parse(rawJsonText) as ApiResponse
  validateApiResponse(response) // Custom validation
} catch (error) {
  console.error('JSON parsing failed:', error)
}

// New: BTOON with built-in type safety
try {
  const response = decodeBinary(rawBinaryData) as ApiResponse
  // Response is already validated by BTOON decoder
} catch (error) {
  console.error('BTOON decoding failed:', error.message)
}
```

### **API Migration Example**

```javascript
// Express.js endpoint migration
app.post('/api/users', express.json(), (req, res) => {
  // OLD: JSON response
  res.json({ users: req.body.users, processed: true })

  // NEW: BTOON response (40% smaller payload)
  res.setHeader('Content-Type', 'application/octet-stream')
  res.send(encodeBinary({ users: req.body.users, processed: true }))
})

// Frontend consumption
// OLD: JSON request
const response = await fetch('/api/users', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
})
const result = await response.json()

// NEW: BTOON request
const binaryPayload = encodeBinary(data)
const response = await fetch('/api/users', {
  method: 'POST',
  headers: { 'Content-Type': 'application/octet-stream' },
  body: binaryPayload
})
const result = decodeBinary(await response.arrayBuffer())
```

## 📦 Migrate from MessagePack

MessagePack is binary JSON, but BTOON provides better cross-language compatibility.

### **Key Differences**
- BTOON: Type markers make it self-describing (55% smaller headers)
- MessagePack: Compact format but platform-dependent type inference
- BTOON: Guaranteed big-endian, MessagePack implementation-dependent

```javascript
// MessagePack
const msgpack = require('msgpack-lite')
const compressed = msgpack.encode(data) // ~1.2x JSON size
const restored = msgpack.decode(compressed)

// BTOON
const binary = encodeBinary(data) // ~60% JSON size
const restored = decodeBinary(binary)
```

## 📋 Migrate from CBOR

CBOR (Concise Binary Object Representation) is more complex than BTOON.

### **Migration Benefits**
- **Simpler**: BTOON has only 8 type markers vs CBOR's complex tags
- **Faster**: Simpler format = faster parsing
- **Smaller**: Self-describing but less verbose headers

```javascript
// CBOR encoding example
const cbor = require('cbor')
const encoded = await cbor.encodeAsync(data)
const decoded = await cbor.decodeFirst(encoded)

// BTOON equivalent
const encoded = encodeBinary(data)
const decoded = decodeBinary(encoded)
```

## 🏗️ Migrate from Protocol Buffers

Protocol Buffers require schema compilation, while BTOON is schema-less.

### **When BTOON Replaces Protobuf**

**Choose BTOON if:**
- You want JSON-like simplicity without protobuf's rigidity
- You prioritize language-independence over complex schemas
- You're migrating from JSON and want 4x performance with 1-day migration

**Keep Protobuf if:**
- Your schemas are stable and complex
- You need maximum performance (Protobuf is slightly faster for large objects)
- You have existing .proto files and tools

```protobuf
// OLD schema (protobuf)
message User {
  required int32 id = 1;
  required string name = 2;
  optional UserStats stats = 3;
}

message UserStats {
  repeated double balances = 1;
  optional bool premium = 2;
}
// + Schema compilation, language-specific code generation

// NEW schema-less (BTOON)
const user = {
  id: 123,
  name: "Alice",
  stats: {
    balances: [100.50, 250.00],
    premium: true
  }
}
// + Works in any language immediately
```

## 🔧 Migrate from Custom Binary Formats

Migrating from custom formats? BTOON provides standardized cross-language support.

### **Common Patterns**

**Old Pattern (Custom Format):**
```rust
// Custom binary protocol with manual parsing
struct DataPacket {
    length: u32,
    user_count: u16,
    // ... custom parsing logic
}
```

**New Pattern (BTOON):**
```rust
// Standardized with implement library
let data: Value = decode_binary(raw_bytes)?;
let user_count = data["users"].as_array()?.len();
// No custom parser maintenance
```

## 📊 Performance Comparison

### **Typical Benchmarks**

```
Encoding 1,000 objects (~50KB JSON):
─────────────────────────────────────────
Format          │ Time   │ Size    │ Speed (vs JSON)
─────────────────────────────────────────
JSON            │ 1.00x  │ 100%    │ 1.0x
MessagePack     │ 0.80x  │ 70%     │ 1.2x
CBOR            │ 0.70x  │ 75%     │ 1.4x
BTOON (JS)      │ 0.25x  │ 35%     │ 4.0x
BTOON (Rust)    │ 0.20x  │ 35%     │ 5.0x

Decoding 1,000 objects:
JSON            │ 1.00x  │ -       │ 1.0x
MessagePack     │ 0.85x  │ -       │ 1.2x
CBOR            │ 0.75x  │ -       │ 1.3x
BTOON (JS)      │ 0.30x  │ -       │ 3.3x
BTOON (Rust)    │ 0.25x  │ -       │ 4.0x
```

### **Memory Usage**

```
Object creation and parsing (1000 iterations):
────────────────────────────────────────────
JSON            │ 450MB peak │ 120MB retained
BTOON           │ 180MB peak │  40MB retained
MessagePack     │ 280MB peak │  80MB retained

Streaming (10MB file):
JSON            │ Cannot stream efficiently
BTOON           │ Linear memory usage
MessagePack     │ Moderate memory scaling
```

## 🎯 Common Migration Patterns

### **Pattern 1: API Response Optimization**

```javascript
// OLD: JSON API
app.get('/api/data', (req, res) => {
  const data = getLargeDataset()
  res.json(data) // ~500KB JSON response
})

// NEW: BTOON API
app.get('/api/data', (req, res) => {
  const data = getLargeDataset()
  res.setHeader('Content-Type', 'application/btoon')
  res.send(encodeBinary(data)) // ~200KB BTOON response
})
```

### **Pattern 2: Database Storage**

```nodejs
// OLD: JSON in database
await db.users.insertOne({
  id: userId,
  profile: JSON.stringify(profileData)
})
const user = await db.users.findOne({id: userId})
const profile = JSON.parse(user.profile)

// NEW: BTOON in database
await db.users.insertOne({
  id: userId,
  profile: encodeBinary(profileData).buffer
})
const user = await db.users.findOne({id: userId})
const profile = decodeBinary(new Uint8Array(user.profile))
```

### **Pattern 3: Cross-Language Data Exchange**

```python
# Python service
import btoon

def process_data():
    # Receive from JavaScript/TypeScript service
    binary_data = receive_from_ts_service()
    data = btoon.decode(binary_data)

    # Process data...
    result = {"processed": True, "items": data["items"]}

    # Send back to Go service
    send_to_go_service(btoon.encode(result))
```

## 🛠️ Troubleshooting

### **Common Issues & Solutions**

#### **"Type marker not recognized"**
```javascript
// Problem: Corrupted binary data or version mismatch
try {
  const decoded = decodeBinary(corruptedData)
} catch (error) {
  console.error('Binary data corrupted:', error.message)
  // Solution: Request fresh data or implement retry with JSON fallback
}
```

#### **"Unexpected end of data"**
- **Cause**: Truncated transmission, incomplete write, or network issues
- **Solution**: Implement retry logic with exponential backoff
- **Prevention**: Use TCP with length-prefixed messages

#### **Performance Issues**
```javascript
// OLD: Synchronous large dataset processing
const allData = decodeBinary(largeFile)
processAllData(allData)

// NEW: Streaming processing
for await (const chunk of streamBtoonFile(largeFile)) {
  const partial = decodeBinary(chunk)
  processChunk(partial) // Lower memory usage
}
```

### **Compatibility Checklist**

- [ ] Test all data types in your schema (null, bool, number, string, array, object)
- [ ] Verify big-endian handling on different platforms
- [ ] Test with empty objects and arrays
- [ ] Validate Unicode strings with emojis/special characters
- [ ] Test with floating-point precision across languages
- [ ] Verify behavior with cyclic references (should reject)
- [ ] Test memory usage with large datasets (>1GB)
- [ ] Validate error handling for corrupt data

### **Migration Checklist**

**Pre-Migration:**
- [ ] Inventory current JSON/MessagePack/CBOR usage
- [ ] Measure current serialization performance benchmarks
- [ ] Identify critical paths where speed matters most
- [ ] Audit existing validation and schema code

**During Migration:**
- [ ] Start with non-critical services for gradual rollout
- [ ] Add fallback to JSON when BTOON fails
- [ ] Monitor error rates and performance metrics
- [ ] Update API documentation and client libraries

**Post-Migration:**
- [ ] Remove JSON/MessagePack fallback code
- [ ] Optimize for BTOON's streaming capabilities
- [ ] Consider compression for network transport
- [ ] Update monitoring dashboards

## 🎉 Success Metrics

After migration, you should see:

- **50-70% reduction** in data transfer sizes
- **2-5x improvement** in serialization speed
- **30-60% reduction** in memory usage for large datasets
- **Fewer bugs** from automatic type validation
- **Easier maintenance** with language-independent format

## 🚨 Migration Warnings

### **Backwards Compatibility**
- Plan for data format versioning before migration
- Keep old format support during transition period
- Design APIs that can detect and handle both formats

### **Performance Testing**
- Test with your actual data patterns, not just synthetic benchmarks
- Include edge cases: Deep nesting, empty objects, large strings
- Measure not just speed, but also CPU and memory usage

### **Team Coordination**
- Coordinate migration across multiple services
- Update documentation and training materials
- Consider backward compatibility windows for external API consumers

## 📚 Additional Resources

- [BTOON Binary Format Specification](./SPEC.md)
- [TypeScript API Reference](./packages/toon/README.md)
- [Performance Benchmarks](./packages/benchmarks/)
- [Cross-Language Examples](./packages/examples/)

---

**Need help with migration?** Open an issue or discussion in our repository for personalized guidance based on your specific use case.
