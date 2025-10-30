'use strict';


const dotenv = require('dotenv');
dotenv.config();


const API_KEYS = process.env.API_KEYS ? process.env.API_KEYS.split(',').map(k => k.trim()).filter(Boolean) : [];
const ADMIN_KEYS = process.env.ADMIN_KEYS ? process.env.ADMIN_KEYS.split(',').map(k => k.trim()).filter(Boolean) : [];


function extractKey(header) {
if (!header) return null;
if (header.toLowerCase().startsWith('bearer ')) return header.slice(7).trim();
return header.trim();
}


module.exports = {
requireApiKey: (req, res, next) => {
try {
const header = req.header('x-api-key') || req.header('authorization');
const key = extractKey(header);
if (!key) return res.status(401).json({ error: 'Missing API key. Provide x-api-key or Authorization header.' });


const isValid = API_KEYS.includes(key) || ADMIN_KEYS.includes(key);
if (!isValid) return res.status(401).json({ error: 'Invalid API key.' });


req.user = { apiKey: key, isAdmin: ADMIN_KEYS.includes(key) };
next();
} catch (err) {
console.error('Auth middleware error', err);
return res.status(500).json({ error: 'Authentication failure.' });
}
}
};