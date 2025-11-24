/*
Basic test program for BTOON Rust implementation
*/

fn main() {
    println!("Testing BTOON Rust implementation...");

    // Test basic functionality
    test_basic_roundtrip();
    test_edge_cases();

    println!("🎉 All Rust BTOON tests completed successfully!");
}

fn test_basic_roundtrip() {
    println!("Testing basic roundtrip...");

    let test_data = r#"
    {
        "user": {
            "id": 12345,
            "name": "Alice Cooper",
            "active": true,
            "balance": 99.99,
            "tags": ["vip", "premium"],
            "settings": {
                "theme": "dark",
                "notifications": {
                    "email": true,
                    "sms": false
                }
            }
        },
        "orders": [
            {"id": "A001", "amount": 25.50},
            {"id": "B002", "amount": 15.75}
        ]
    }
    "#;

    // Parse JSON to serde Value
    let value: serde_json::Value = serde_json::from_str(test_data).expect("Failed to parse JSON");

    // Encode to BTOON binary
    let binary_data = btoon::encode(&value).expect("Failed to encode");
    println!("  Encoded to {} bytes", binary_data.len());

    // Decode back from binary
    let decoded: serde_json::Value = btoon::decode(&binary_data).expect("Failed to decode");
    println!("  Decoded back to serde Value");

    // Verify roundtrip success
    assert_eq!(value, decoded, "Roundtrip data mismatch");

    // Test specific nested access
    assert_eq!(decoded["user"]["name"], "Alice Cooper");
    assert_eq!(decoded["orders"][0]["amount"], 25.50);
    assert_eq!(decoded["user"]["settings"]["notifications"]["email"], true);

    println!("  ✅ Basic roundtrip test passed");
}

fn test_edge_cases() {
    println!("Testing edge cases...");

    // Test null values
    let null_data: serde_json::Value = serde_json::from_str(r#"{"key": null, "array": [1, null, 3]}"#).unwrap();
    let encoded = btoon::encode(&null_data).unwrap();
    let decoded = btoon::decode(&encoded).unwrap();
    assert_eq!(null_data, decoded);

    // Test empty structures
    let empty_data: serde_json::Value = serde_json::from_str(r#"{"empty_dict": {}, "empty_list": []}"#).unwrap();
    let encoded = btoon::encode(&empty_data).unwrap();
    let decoded = btoon::decode(&encoded).unwrap();
    assert_eq!(empty_data, decoded);

    // Test Unicode strings
    let unicode_data: serde_json::Value = serde_json::from_str(r#"{"emojis": "🚀✨🎉", "mixed": "Hello 世界 🌍"}"#).unwrap();
    let encoded = btoon::encode(&unicode_data).unwrap();
    let decoded = btoon::decode(&encoded).unwrap();
    assert_eq!(unicode_data, decoded);

    println!("  ✅ Edge case tests passed");
}
