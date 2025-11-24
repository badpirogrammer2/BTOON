#!/usr/bin/env python3
"""
Basic test script for BTOON Python implementation
"""

import btoon

def test_basic_functionality():
    """Test basic encode/decode functionality"""

    # Test data
    test_data = {
        "user": {
            "id": 12345,
            "name": "Alice Cooper",
            "active": True,
            "balance": 99.99,
            "tags": ["vip", "premium"],
            "settings": {
                "theme": "dark",
                "notifications": {"email": True, "sms": False}
            }
        },
        "orders": [
            {"id": "A001", "amount": 25.50},
            {"id": "B002", "amount": 15.75}
        ]
    }

    print("Testing BTOON Python implementation...")

    # Encode to binary
    print("1. Encoding data...")
    binary_data = btoon.encode(test_data)
    print(f"   Encoded to {len(binary_data)} bytes")

    # Decode from binary
    print("2. Decoding data...")
    decoded_data = btoon.decode(binary_data)
    print(f"   Decoded back to Python objects")

    # Verify roundtrip success
    print("3. Verifying data integrity...")
    assert decoded_data == test_data, "Roundtrip failed!"

    # Test specific nested access
    assert decoded_data["user"]["name"] == "Alice Cooper"
    assert decoded_data["orders"][0]["amount"] == 25.50
    assert decoded_data["user"]["settings"]["notifications"]["email"] == True

    print("✅ All tests passed!")
    return True

def test_edge_cases():
    """Test edge cases and special values"""

    print("\nTesting edge cases...")

    # Test null values
    data_with_null = {"key": None, "array": [1, None, 3]}
    encoded = btoon.encode(data_with_null)
    decoded = btoon.decode(encoded)
    assert decoded == data_with_null

    # Test empty structures
    empty_structures = {"empty_dict": {}, "empty_list": []}
    encoded = btoon.encode(empty_structures)
    decoded = btoon.decode(encoded)
    assert decoded == empty_structures

    # Test Unicode strings
    unicode_data = {"emojis": "🚀✨🎉", "mixed": "Hello 世界 🌍"}
    encoded = btoon.encode(unicode_data)
    decoded = btoon.decode(encoded)
    assert decoded == unicode_data

    print("✅ Edge case tests passed!")
    return True

if __name__ == "__main__":
    try:
        test_basic_functionality()
        test_edge_cases()
        print("\n🎉 All Python BTOON tests completed successfully!")
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        exit(1)
