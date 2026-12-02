const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    avatarColor: { type: String, default: '#1B2A4A' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
