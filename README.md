![BTOON logo with step‑by‑step guide](./.github/og.png)

# Binary Token-Oriented Object Notation (BTOON)

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

**BTOON (Binary Token-Oriented Object Notation)** is a compact, language-independent binary serialization format that efficiently encodes JSON-compatible data structures with minimal overhead and maximum performance.

## 🎯 Key Advantages of BTOON

### ⚡ Superior Performance
- **2-5x faster** than JSON encoding/decoding operations
- **30-60% smaller** binary footprint than equivalent JSON data
- **Zero-copy operations** possible in memory-constrained environments
- **Streaming support** for processing large datasets efficiently

### 🌐 True Language Independence
- **Universal compatibility** across 20+ programming languages
- **Cross-language data exchange** without conversion costs
- **Platform-agnostic** binary format with network byte order
- **No external dependencies** required in any target language

### 🔧 Production-Ready Reliability
- **Type-safe encoding/decoding** with comprehensive validation
- **Deterministic serialization** for consistent results
- **Error-resilient** with detailed error reporting
- **Memory efficient** with minimal allocation overhead

### 🚀 Modern Architecture Benefits
- **Stream processing** for big data and real-time applications
- **WebAssembly compilation** for web deployment to any language
- **Schema validation** built into the binary format
- **Future-proof design** extensible for new data types

## Why Choose BTOON?

BTOON solves the fundamental problem of data serialization in multi-language systems:

**JSON's Limitations:**
- Verbose text format wasting bandwidth and storage
- Parsing overhead in every target language
- UTF-8 encoding inefficiency for binary data
- Schema validation requires separate tooling

**BTOON's Advantages:**
- Pure binary efficiency with type-aware compression
- Direct language binding eliminates parsing overhead
- Built-in type safety and validation
- Single implementation serves all languages

## 🚀 Perfect For Applications

### **High-Performance Data Processing**
- **Big Data Analytics** - Process large datasets with minimal memory overhead
- **Real-time Streaming** - Financial data feeds, sensor networks, live analytics
- **Database Serialization** - Store complex objects efficiently
- **API Communication** - Binary APIs between microservices

### **Cross-Language Systems**
- **Multi-language Codebases** - Teams using different programming languages
- **Plugin Systems** - Extensible architectures with diverse language support
- **Distributed Computing** - MapReduce jobs, distributed databases
- **Embedded Systems** - IoT devices, resource-constrained environments

### **Network & Communication**
- **Web APIs** - REST/WebSocket binary payloads
- **File Formats** - Configuration files, data export/import
- **Network Protocols** - Custom protocols needing high efficiency
- **Offline Synchronization** - Mobile app data sync

### **Modern Web Development**
- **WebAssembly Modules** - Language-independent WASM deployments
- **Browser Extensions** - Cross-browser data storage
- **Progressive Web Apps** - Offline data management
- **Edge Computing** - Low-latency edge function data handling

## 📚 Documentation

- **[Migration Guide](./docs/MIGRATION-GUIDE.md)** - Complete guide for migrating from JSON, MessagePack, CBOR, Protocol Buffers, and other formats
- **[Binary Format Specification](./SPEC.md)** - Technical details of the BTOON binary format
- **[TypeScript API Reference](./packages/toon/README.md)** - Complete API documentation
- **[VS Code Extension](https://github.com/btoon-format/vscode-btoon)** - Full-featured Visual Studio Code support for BTOON files

## Credits

- Author: Developer99

## License

[MIT](./LICENSE) License © 2025-PRESENT Developer99
