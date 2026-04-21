const crypto = require('crypto');

// Fungsi Decrypt (tiada perubahan)
function decrypt(text, key) {
    try {
        if (!text || typeof text !== 'string' || !text.includes(':')) return text;
        const parts = text.split(':');
        const iv = Buffer.from(parts[0], 'hex');
        const encryptedText = Buffer.from(parts[1], 'hex');
        const decipherKey = Buffer.from(key.padEnd(32, '0').slice(0, 32));
        
        const decipher = crypto.createDecipheriv('aes-256-cbc', decipherKey, iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        
        return decrypted.toString('utf8');
    } catch (e) {
        return "Error Decrypting"; 
    }
}

exports.handler = async (event, context) => {
    // URL Google Apps Script anda (Sila letak URL anda di sini)
    const GAS_URL = "https://script.google.com/macros/s/AKfycbwwC7QkfErJiIFj4kfMMQBhuDUbJQ7BJ_ipZ5VeRyxPp32tYvu_8LqoD-O6DzjzkA5XIw/exec"; 
    const key = process.env.ENCRYPTION_KEY;

    try {
        // 1. Ambil data dari Google Sheet (GET request)
        const response = await fetch(GAS_URL);
        const rawData = await response.json();

        // 2. Loop dan Decrypt
        const cleanData = rawData.map(item => {
            return {
                ...item,
                ic: decrypt(item.ic, key),
                telefon: decrypt(item.telefon, key),
                alamat: decrypt(item.alamat, key)
            };
        });

        return {
            statusCode: 200,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(cleanData)
        };
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Gagal mengambil/decrypt data: " + error.message })
        };
    }
};