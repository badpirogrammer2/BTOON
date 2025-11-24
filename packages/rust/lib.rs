/*! # BTOON (Binary Token-Oriented Object Notation)

A high-performance binary serialization format for JSON data.

## Example

```rust
use btoon::{encode, decode};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
struct Data {
    name: String,
    value: i32,
}

let data = Data { name: "test".to_string(), value: 42 };
let binary = encode(&data)?;
let decoded: Data = decode(&binary)?;
```
*/

use std::io::{Read, Write};
use serde::{Deserialize, Serialize};

// Public API
pub fn encode<T: Serialize>(value: &T) -> Result<Vec<u8>, Error> {
    let mut buffer = Vec::new();
    to_writer(&mut buffer, value)?;
    Ok(buffer)
}

pub fn decode<T: for<'de> Deserialize<'de>>(data: &[u8]) -> Result<T, Error> {
    from_reader(&mut std::io::Cursor::new(data))
}

// Writer/Reader functions for streaming
pub fn to_writer<W, T: Serialize>(writer: W, value: &T) -> Result<(), Error>
where
    W: Write,
{
    let serializer = Serializer { writer };
    value.serialize(serializer)?;
    Ok(())
}

pub fn from_reader<R, T: for<'de> Deserialize<'de>>(reader: R) -> Result<T, Error>
where
    R: Read,
{
    let mut deserializer = Deserializer { reader };
    T::deserialize(&mut deserializer)
}

// Error type
#[derive(Debug)]
pub enum Error {
    Io(std::io::Error),
    Custom(String),
}

impl std::fmt::Display for Error {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        match self {
            Error::Io(e) => write!(f, "IO error: {}", e),
            Error::Custom(s) => write!(f, "{}", s),
        }
    }
}

impl std::error::Error for Error {}

impl From<std::io::Error> for Error {
    fn from(e: std::io::Error) -> Self {
        Error::Io(e)
    }
}

// Serializer implementation
struct Serializer<W> {
    writer: W,
}

impl<W: Write> serde::Serializer for Serializer<W> {
    type Ok = ();
    type Error = Error;

    // Implementation would write BTOON binary format
    // This is a skeleton - full implementation would encode each type

    fn serialize_bool(self, v: bool) -> Result<(), Error> {
        if v {
            self.writer.write_all(&[0x11])
        } else {
            self.writer.write_all(&[0x10])
        }
        .map_err(Into::into)
    }

    fn serialize_i32(self, v: i32) -> Result<(), Error> {
        self.writer.write_all(&[0x12])?;
        self.writer.write_all(&v.to_be_bytes())?;
        Ok(())
    }

    fn serialize_f64(self, v: f64) -> Result<(), Error> {
        self.writer.write_all(&[0x13])?;
        self.writer.write_all(&v.to_be_bytes())?;
        Ok(())
    }

    fn serialize_str(self, v: &str) -> Result<(), Error> {
        self.writer.write_all(&[0x20])?;
        let utf8 = v.as_bytes();
        self.writer.write_all(&(utf8.len() as u32).to_be_bytes())?;
        self.writer.write_all(utf8)?;
        Ok(())
    }

    // Additional methods for arrays, maps, etc.
    // This is simplified - full implementation needed

    fn serialize_none(self) -> Result<(), Error> {
        self.writer.write_all(&[0x00]).map_err(Into::into)
    }

    fn serialize_some<T: ?Sized + Serialize>(self, value: &T) -> Result<(), Error> {
        value.serialize(self)
    }

    fn serialize_unit(self) -> Result<(), Error> {
        self.serialize_none()
    }

    fn serialize_unit_struct(self, _name: &'static str) -> Result<(), Error> {
        self.serialize_none()
    }

    // ... other required methods
    // (omitted for brevity - full serde::Serializer impl needed)
}

// Deserializer implementation
struct Deserializer<R> {
    reader: R,
}

impl<'de, 'a, R: Read> serde::Deserializer<'de> for &'a mut Deserializer<R> {
    type Error = Error;

    // Implementation would read BTOON binary format
    // This is a skeleton

    fn deserialize_bool<V>(self, visitor: V) -> Result<V::Value, Error>
    where
        V: serde::de::Visitor<'de>,
    {
        let mut byte = [0u8; 1];
        self.reader.read_exact(&mut byte)?;
        match byte[0] {
            0x10 => visitor.visit_bool(false),
            0x11 => visitor.visit_bool(true),
            _ => Err(Error::Custom("Expected boolean".to_string())),
        }
    }

    // ... other deserialization methods
    // (full implementation needed for complete functionality)
}

// Marks this as a library
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_bool_encoding() {
        let encoded = encode(&true).unwrap();
        assert_eq!(encoded, vec![0x11]);

        let decoded: bool = decode(&encoded).unwrap();
        assert_eq!(decoded, true);
    }
}
