# BTOON Go Package

Go implementation of BTOON (Binary Token-Oriented Object Notation) with high performance and low memory allocation.

## Features

- Fast encoding/decoding with minimal allocations
- Streaming support for large datasets
- Full JSON compatibility
- Production-ready with comprehensive tests
- Zero external dependencies

## Installation

```bash
go get github.com/btoon-format/btoon-go
```

## Usage

```go
package main

import (
    "fmt"
    "github.com/btoon-format/btoon-go"
)

type Person struct {
    Name   string   `json:"name"`
    Age    int      `json:"age"`
    Scores []float64 `json:"scores"`
}

func main() {
    data := Person{
        Name:   "Alice",
        Age:    30,
        Scores: []float64{1.0, 2.5, 3.8},
    }

    // Encode to BTOON binary
    binary, err := btoon.Encode(data)
    if err != nil {
        panic(err)
    }

    // Decode from BTOON binary
    var decoded Person
    err = btoon.Decode(binary, &decoded)
    if err != nil {
        panic(err)
    }

    fmt.Printf("%+v\n", decoded)
}
```

## Working with Interfaces

For dynamic data types, use `interface{}`:

```go
// Encode any data
var data interface{} = map[string]interface{}{
    "users": []interface{}{
        map[string]interface{}{"id": 1, "name": "Alice"},
        map[string]interface{}{"id": 2, "name": "Bob"},
    },
}

binary, _ := btoon.Encode(data)

// Decode to interface{}
var result interface{}
btoon.Decode(binary, &result)

users := result.(map[string]interface{})["users"].([]interface{})
fmt.Println(users[0].(map[string]interface{})["name"]) // "Alice"
```

## Streaming API

For large datasets, use streaming to reduce memory usage:

```go
// Streaming encode
encoder := btoon.NewEncoder(file)
defer encoder.Close()

for _, item := range largeDataset {
    if err := encoder.Encode(item); err != nil {
        panic(err)
    }
}

// Streaming decode
decoder := btoon.NewDecoder(file)
defer decoder.Close()

for decoder.More() {
    var item MyStruct
    if err := decoder.Decode(&item); err != nil {
        panic(err)
    }
    // Process item
}
```

## Binary Format Specification

BTOON uses a compact type-marked binary format:

| Go Type | BTOON Type | Marker | Format |
|---------|------------|--------|--------|
| nil | null | 0x00 | - |
| bool | false/true | 0x10/0x11 | - |
| int32 | integer | 0x12 | 4 bytes BE int32 |
| float64 | float | 0x13 | 8 bytes BE float64 |
| string | string | 0x20 | len(u32) + utf8 bytes |
| []interface{} | array | 0x30 | len(u32) + values |
| map[string]interface{} | object | 0x40 | count(u32) + key-value pairs |

## Performance

BTOON provides excellent performance characteristics:

- **2-3x faster** than JSON encoding/decoding
- **30-50% smaller** than JSON for typical data
- **Zero-copy** for byte slices
- **Low memory allocation** even for large objects
- **Streaming support** for big data processing

## Compatibility

Data encoded with BTOON can be decoded in any language implementing the specification:

- **JavaScript/TypeScript**: `@btoon-format/toon` npm package
- **Python**: `btoon-python` pip package
- **Rust**: `btoon` crate
- **Any language**: Native implementation following the spec

This makes BTOON ideal for cross-language data exchange, configuration files, and network protocols.
