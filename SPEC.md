# BTOON Specification

The BTOON specification is maintained alongside the implementation repository.

## Current Version

**Version 2.0** (2025-11-23)

## Quick Links

- **[Full Specification](./SPEC.md)** - Complete technical specification
- **[Migration Guide](./docs/MIGRATION-GUIDE.md)** - Complete guide for migrating from JSON, MessagePack, CBOR, Protocol Buffers, and other formats
- **[Test Suite](./packages/toon/test/)** - Language-agnostic test fixtures for implementations
- **[API Reference](./packages/toon/README.md)** - TypeScript API documentation
- **[CLI Tools](./packages/cli/)** - Command-line conversion utilities

## BTOON vs TOON

BTOON (Binary Token-Oriented Object Notation) extends the TOON (Text Token-Oriented Object Notation) format with:

- **Binary Efficiency**: 30-60% smaller than JSON, 2-5x faster processing
- **Type Safety**: Comprehensive validation and error handling
- **Cross-Language**: Consistent binary format across all implementations
- **Production Ready**: Enterprise-grade testing and reliability

## Why BTOON?

BTOON provides all the benefits of TOON plus:

- **Performance**: Binary format for high-performance applications
- **Compatibility**: Seamless JSON ↔ BTOON conversion
- **Ecosystem**: Multi-language support (TypeScript, Python, Rust, Go)
- **Ecosystem**: VS Code extension, CLI tools, comprehensive testing

## This Repository

This repository (`btoon-format/btoon`) contains the **complete BTOON ecosystem** including:

- ✅ Core implementations in multiple languages
- ✅ Comprehensive test coverage and performance benchmarks
- ✅ CLI tools for format conversion and validation
- ✅ VS Code extension with binary inspection features
- ✅ Complete documentation and migration guides

For issues, contributions, and specifications, use this repository: [github.com/btoon-format/btoon](https://github.com/btoon-format/btoon)
