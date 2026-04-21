const crypto = require('crypto');

exports.handler = async (event, context) => {
    // Pastikan ini adalah request POST
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: "Method Not Allowed" };

    const data = JSON.parse(event.body);
    const key = process.env.ENCRYPTION_KEY; // Ambil kunci dari Netlify Variable

    function encrypt(text) {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key.padEnd(32, '0').slice(0,32)), iv);
        let encrypted = cipher.update(text);
        encrypted = Buffer.concat([encrypted, cipher.final()]);
        return iv.toString('hex') + ':' + encrypted.toString('hex');
    }

    // Encrypt data sensitif
    data.ic = encrypt(data.ic);
    data.telefon = encrypt(data.telefon);
    data.alamat = encrypt(data.alamat);

    // Hantar ke Google Apps Script (Sila letak URL Google Sheet kau kat sini)
    const GAS_URL = "https://script.google.com/macros/s/AKfycbwwC7QkfErJiIFj4kfMMQBhuDUbJQ7BJ_ipZ5VeRyxPp32tYvu_8LqoD-O6DzjzkA5XIw/exec";
    
    await fetch(GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    return {
        statusCode: 200,
        body: JSON.stringify({ message: "Data selamat di-encrypt!" })
    };
};