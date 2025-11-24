import { expect, test } from 'vitest'
import { encodeBinary, decodeBinary } from '../src'

test('binary roundtrip', () => {
  const data = { name: 'Alice', age: 30, active: true, notes: [1, 2, 3] }
  const encoded = encodeBinary(data)
  expect(encoded).toBeInstanceOf(Uint8Array)
  const decoded = decodeBinary(encoded)
  expect(decoded).toEqual(data)
})

test('binary primitives', () => {
  expect(decodeBinary(encodeBinary(null))).toBe(null)
  expect(decodeBinary(encodeBinary(true))).toBe(true)
  expect(decodeBinary(encodeBinary(false))).toBe(false)
  expect(decodeBinary(encodeBinary(42))).toBe(42)
  expect(decodeBinary(encodeBinary('hello'))).toBe('hello')
  expect(decodeBinary(encodeBinary(3.14))).toBe(3.14)
})

test('binary arrays', () => {
  const data = ['a', 'b', 'c']
  const encoded = encodeBinary(data)
  const decoded = decodeBinary(encoded)
  expect(decoded).toEqual(data)
})

test('binary objects', () => {
  const data = { key: 'value', num: 123, bool: true, arr: [1, 2] }
  const encoded = encodeBinary(data)
  const decoded = decodeBinary(encoded)
  expect(decoded).toEqual(data)
})
