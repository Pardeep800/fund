const crypto = require('crypto');

function getKeyFromBase64(b64) {
    return Buffer.from(b64, 'base64');
}

function encryptAesGcm(buffer, keyB64) {
    const key = getKeyFromBase64(keyB64);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, enc]);
}

function decryptAesGcm(encrypted, keyB64) {
    const key = getKeyFromBase64(keyB64);
    const iv = encrypted.subarray(0, 12);
    const tag = encrypted.subarray(12, 28);
    const data = encrypted.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]);
}

function sha256(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

module.exports = { encryptAesGcm, decryptAesGcm, sha256 };


