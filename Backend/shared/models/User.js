const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    role: { type: String, enum: ['founder', 'investor', 'admin'], default: 'founder' },
    tier: { type: String, enum: ['free', 'premium'], default: 'free' },
    full_name: String,
    avatar_url: String
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('User', userSchema);
