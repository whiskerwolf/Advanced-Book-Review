'use strict';


const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Joi = require('joi');


const auth = require('../middlewares/auth');
const store = require('../utils/fileStore');


const router = express.Router();


// Validation schemas
const createSchema = Joi.object({
bookTitle: Joi.string().trim().min(1).max(300).required(),
author: Joi.string().trim().min(1).max(200).required(),
reviewText: Joi.string().trim().min(5).required(),
rating: Joi.number().integer().min(1).max(5).required(),
tags: Joi.array().items(Joi.string().trim()).optional(),
status: Joi.string().valid('pending','approved').optional()
});


const updateSchema = Joi.object({
reviewText: Joi.string().trim().min(5).optional(),
rating: Joi.number().integer().min(1).max(5).optional(),
tags: Joi.array().items(Joi.string().trim()).optional()
}).or('reviewText','rating','tags');


// POST /api/reviews
router.post('/', auth.requireApiKey, async (req, res) => {
try {
const { error, value } = createSchema.validate(req.body, { abortEarly: false });
if (error) return res.status(400).json({ error: 'Validation failed', details: error.details.map(d => d.message) });


const reviews = await store.readReviews();


// duplicate check (same bookTitle + author by same user)
const duplicate = reviews.find(r => r.bookTitle.toLowerCase() === value.bookTitle.toLowerCase() &&
r.author.toLowerCase() === value.author.toLowerCase() && r.userApiKey === req.user.apiKey);
if (duplicate) return res.status(409).json({ error: 'Duplicate review: you already reviewed this book.' });


const now = new Date().toISOString();
const newReview = {
id: uuidv4(),
bookTitle: value.bookTitle,
author: value.author,
reviewText: value.reviewText,
rating: value.rating,
tags: value.tags || [],
status: value.status || 'pending',
createdAt: now,
updatedAt: now,
userApiKey: req.user.apiKey
};


reviews.push(newReview);
await store.writeReviews(reviews);


return res.status(201).json(newReview);
} catch (err) {
console.error('POST /api/reviews error', err);
return res.status(500).json({ error: 'Failed to add review.' });
}
});


// GET /api/reviews
// Query params: author, rating, status, sort, order
module.exports = router;