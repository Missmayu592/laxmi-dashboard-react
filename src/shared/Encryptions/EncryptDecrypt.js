import CryptoJS from "crypto-js";

const secretKey = "PassEncrypt@1234";

export const decryptData = (encryptedData = '', iv = '') => {
    const ciphertext = CryptoJS.enc.Base64.parse(encryptedData);
    const ivBytes = CryptoJS.enc.Base64.parse(iv);

    const decryptedBytes = CryptoJS.AES.decrypt(
        { ciphertext },
        CryptoJS.enc.Utf8.parse(secretKey),
        {
            iv: ivBytes,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
        }
    );

    return decryptedBytes.toString(CryptoJS.enc.Utf8);
};
