# BTOON Rust Binding

Rust crate for BTOON (Binary Token-Oriented Object Notation) serialization.

## Features

- Zero-copy deserialization where possible
- No unsafe code by default
- Serde integration for easy data structure conversion
- Full BTOON binary specification compliance
- Memory efficient streaming API

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
btoon = "0.1"
```

## Usage

```rust
use btoon::{encode, decode};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
struct Person {
    name: String,
    age: u32,
    scores: Vec<f64>,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let data = Person {
        name: "Alice".to_string(),
        age: 30,
        scores: vec![1.0, 2.5, 3.8],
    };

    // Encode to BTOON binary
    let binary = encode(&data)?;

    // Decode from BTOON binary
    let decoded: Person = decode(&binary)?;
    println!("{:?}", decoded);

    Ok(())
}
```

## Manual Encoding/Decoding

For manual control without Serde:

```rust
use btoon::{to_writer, from_reader};
use std::io::Cursor;

fn main() {
    let data = vec!["hello", "world"];

    // Encode to writer
    let mut buffer = Vec::new();
    to_writer(&mut buffer, &data).unwrap();

    // Decode from reader
    let cursor = Cursor::new(buffer);
    let decoded: Vec<String> = from_reader(cursor).unwrap();
}
```

## Binary Format Specification

BTOON uses a type-prefixed binary format for maximum efficiency:

| Type | Marker | Format |
|------|--------|--------|
| null | 0x00 | - |
| false | 0x10 | - |
| true | 0x11 | - |
| i32 | 0x12 | 4 bytes BE |
| f64 | 0x13 | 8 bytes BE |
| string | 0x20 | len(u32) + utf8 |
| array | 0x30 | len(u32) + items |
| object | 0x40 | count(u32) + pairs |

## Performance

BTOON is designed for high performance:
- Faster than JSON for most use cases
- Smaller binary size than compressed JSON
- Zero-copy deserialization for primitive arrays
- Optional streaming for large datasets
