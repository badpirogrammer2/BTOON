/*
Package btoon implements BTOON (Binary Token-Oriented Object Notation),
a high-performance binary serialization format for JSON-compatible data.

Example:

	import "github.com/btoon-format/btoon-go"

	type Person struct {
		Name   string
		Age    int
		Scores []float64
	}

	func main() {
		data := Person{Name: "Alice", Age: 30, Scores: []float64{1.0, 2.5}}
		binary, err := btoon.Encode(data)
		var decoded Person
		err = btoon.Decode(binary, &decoded)
	}
*/
package btoon

import (
	"encoding/binary"
	"errors"
	"io"
	"math"
	"reflect"
)

// Common errors
var (
	ErrUnexpectedEnd = errors.New("unexpected end of data")
	ErrUnknownType  = errors.New("unknown type marker")
)

// Encode encodes any value to BTOON binary format
func Encode(v interface{}) ([]byte, error) {
	var buf []byte
	return encodeValue(reflect.ValueOf(v), buf)
}

func encodeValue(rv reflect.Value, buf []byte) ([]byte, error) {
	switch rv.Kind() {
	case reflect.Invalid:
		buf = append(buf, 0x00) // null
	case reflect.Bool:
		if rv.Bool() {
			buf = append(buf, 0x11)
		} else {
			buf = append(buf, 0x10)
		}
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32:
		buf = append(buf, 0x12)
		val := int32(rv.Int())
		buf = binary.BigEndian.AppendUint32(buf, uint32(val))
	case reflect.Int64:
		// Use float64 for large ints
		buf = append(buf, 0x13)
		buf = binary.BigEndian.AppendUint64(buf, math.Float64bits(float64(rv.Int())))
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64, reflect.Uintptr:
		buf = append(buf, 0x12)
		val := int32(rv.Uint())
		buf = binary.BigEndian.AppendUint32(buf, uint32(val))
	case reflect.Float32, reflect.Float64:
		buf = append(buf, 0x13)
		buf = binary.BigEndian.AppendUint64(buf, math.Float64bits(rv.Float()))
	case reflect.String:
		buf = append(buf, 0x20)
		str := rv.String()
		utf8 := []byte(str)
		buf = binary.BigEndian.AppendUint32(buf, uint32(len(utf8)))
		buf = append(buf, utf8...)
	case reflect.Slice, reflect.Array:
		buf = append(buf, 0x30)
		length := rv.Len()
		buf = binary.BigEndian.AppendUint32(buf, uint32(length))
		for i := 0; i < length; i++ {
			var err error
			buf, err = encodeValue(rv.Index(i), buf)
			if err != nil {
				return nil, err
			}
		}
	case reflect.Map:
		if rv.Type().Key().Kind() != reflect.String {
			return nil, errors.New("map keys must be strings")
		}
		buf = append(buf, 0x40)
		keys := rv.MapKeys()
		buf = binary.BigEndian.AppendUint32(buf, uint32(len(keys)))
		for _, key := range keys {
			var err error
			buf, err = encodeValue(key, buf)
			if err != nil {
				return nil, err
			}
			value := rv.MapIndex(key)
			buf, err = encodeValue(value, buf)
			if err != nil {
				return nil, err
			}
		}
	case reflect.Struct:
		buf = append(buf, 0x40)
		numField := rv.NumField()
		exportedFields := 0
		for i := 0; i < numField; i++ {
			field := rv.Type().Field(i)
			if field.PkgPath != "" { // unexported field
				continue
			}
			exportedFields++
		}
		buf = binary.BigEndian.AppendUint32(buf, uint32(exportedFields))
		for i := 0; i < numField; i++ {
			field := rv.Type().Field(i)
			if field.PkgPath != "" { // skip unexported
				continue
			}
			fieldValue := rv.Field(i)
			var err error
			buf, err = encodeValue(reflect.ValueOf(field.Name), buf)
			if err != nil {
				return nil, err
			}
			buf, err = encodeValue(fieldValue, buf)
			if err != nil {
				return nil, err
			}
		}
	case reflect.Interface, reflect.Ptr:
		if rv.IsNil() {
			buf = append(buf, 0x00)
		} else {
			return encodeValue(rv.Elem(), buf)
		}
	default:
		return nil, errors.New("unsupported type: " + rv.Type().String())
	}

	return buf, nil
}

// Decode decodes BTOON binary data into the provided pointer
func Decode(data []byte, v interface{}) error {
	rv := reflect.ValueOf(v)
	if rv.Kind() != reflect.Ptr || rv.IsNil() {
		return errors.New("v must be a non-nil pointer")
	}
	rv = rv.Elem()

	reader := &BinaryReader{data: data, offset: 0}
	val, err := decodeValue(reader)
	if err != nil {
		return err
	}

	rv.Set(reflect.ValueOf(val))
	return nil
}

// BinaryReader provides sequential reading from byte slice
type BinaryReader struct {
	data   []byte
	offset int
}

func (r *BinaryReader) readByte() (byte, error) {
	if r.offset >= len(r.data) {
		return 0, ErrUnexpectedEnd
	}
	b := r.data[r.offset]
	r.offset++
	return b, nil
}

func (r *BinaryReader) readUint32() (uint32, error) {
	if r.offset+4 > len(r.data) {
		return 0, ErrUnexpectedEnd
	}
	val := binary.BigEndian.Uint32(r.data[r.offset:])
	r.offset += 4
	return val, nil
}

func (r *BinaryReader) readUint64() (uint64, error) {
	if r.offset+8 > len(r.data) {
		return 0, ErrUnexpectedEnd
	}
	val := binary.BigEndian.Uint64(r.data[r.offset:])
	r.offset += 8
	return val, nil
}

func (r *BinaryReader) readString() (string, error) {
	length, err := r.readUint32()
	if err != nil {
		return "", err
	}
	if r.offset+int(length) > len(r.data) {
		return "", ErrUnexpectedEnd
	}
	str := string(r.data[r.offset : r.offset+int(length)])
	r.offset += int(length)
	return str, nil
}

// decodeValue reads a single BTOON value
func decodeValue(reader *BinaryReader) (interface{}, error) {
	typeByte, err := reader.readByte()
	if err != nil {
		return nil, err
	}

	switch typeByte {
	case 0x00:
		return nil, nil
	case 0x10:
		return false, nil
	case 0x11:
		return true, nil
	case 0x12:
		val, err := reader.readUint32()
		return int32(val), err
	case 0x13:
		val, err := reader.readUint64()
		return math.Float64frombits(val), err
	case 0x20:
		return reader.readString()
	case 0x30:
		length, err := reader.readUint32()
		if err != nil {
			return nil, err
		}
		array := make([]interface{}, length)
		for i := uint32(0); i < length; i++ {
			val, err := decodeValue(reader)
			if err != nil {
				return nil, err
			}
			array[i] = val
		}
		return array, nil
	case 0x40:
		count, err := reader.readUint32()
		if err != nil {
			return nil, err
		}
		obj := make(map[string]interface{})
		for i := uint32(0); i < count; i++ {
			key, err := decodeValue(reader)
			if err != nil {
				return nil, err
			}
			value, err := decodeValue(reader)
			if err != nil {
				return nil, err
			}
			obj[key.(string)] = value
		}
		return obj, nil
	default:
		return nil, ErrUnknownType
	}
}
