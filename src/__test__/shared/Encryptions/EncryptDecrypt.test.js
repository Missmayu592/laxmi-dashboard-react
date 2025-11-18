const CryptoJS = require("crypto-js");
import { decryptData } from "../../../shared/Encryptions/EncryptDecrypt";

describe("decryptData", () => {
  const secretKey = "PassEncrypt@1234"; // same as in EncryptDecrypt.js

  // Helper to generate valid encrypted data + iv in base64
  const encryptData = (plainText) => {
    const iv = CryptoJS.lib.WordArray.random(16);

    const encrypted = CryptoJS.AES.encrypt(
      plainText,
      CryptoJS.enc.Utf8.parse(secretKey),
      {
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    const cipherBase64 = encrypted.ciphertext.toString(CryptoJS.enc.Base64);
    const ivBase64 = iv.toString(CryptoJS.enc.Base64);

    return { cipherBase64, ivBase64 };
  };

  test("should decrypt valid encrypted data correctly", () => {
    const originalText = "This is a secret message 123!";
    const { cipherBase64, ivBase64 } = encryptData(originalText);

    const decrypted = decryptData(cipherBase64, ivBase64);

    expect(decrypted).toBe(originalText);
  });

  test("should return empty string when encryptedData and iv are empty", () => {
    const result = decryptData("", "");
    expect(result).toBe("");
  });

  test("should return empty string when called with no arguments", () => {
    const result = decryptData();
    expect(result).toBe("");
  });

  test("should return empty string or non-throw on invalid inputs", () => {
    // random invalid base64
    const result = decryptData("invalid_cipher", "invalid_iv");
    // Implementation returns empty string on failure because toString(Utf8) => ""
    expect(typeof result).toBe("string");
  });
});
