const CryptoJS = require("crypto-js");

const secretKey = "PassEncrypt@1234"

export const decryptData = (encryptedData = '', iv = '') => {
    // Decode the base64 encoded encrypted data and IV
    const ciphertext = CryptoJS.enc.Base64.parse(encryptedData);
    const ivBytes = CryptoJS.enc.Base64.parse(iv);

    // Decrypt using AES CBC mode
    const decryptedBytes = CryptoJS.AES.decrypt(
        { ciphertext: ciphertext },
        CryptoJS.enc.Utf8.parse(secretKey),
        {
            iv: ivBytes,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
        }
    );

    // Convert bytes to UTF-8 string
    const decryptedText = decryptedBytes.toString(CryptoJS.enc.Utf8);
    return decryptedText;
}

