const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();
const AVATAR_COLORS = ['#1B2A4A', '#B14A4A', '#2F7A5E', '#6B4FA0', '#B5762A'];

function signToken(user) {
    return jwt.sign(
        { id: user._id, name: user.name, email: user.email, role: user.role, avatarColor: user.avatarColor },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
}

function publicUser(user) {
    return { id: user._id, name: user.name, email: user.email, role: user.role, avatarColor: user.avatarColor };
}

router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
        }
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
        }
        const hashed = await bcrypt.hash(password, 10);
        const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
        const user = await User.create({ name, email, password: hashed, role: 'member', avatarColor: color });
        await ActivityLog.create({ user: user._id, message: `${user.name} joined the workspace` });

        res.json({ success: true, message: 'Account created', token: signToken(user), user: publicUser(user) });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please enter both email and password.' });
        }
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
        }
        res.json({ success: true, message: 'Signed in', token: signToken(user), user: publicUser(user) });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.get('/me', verifyToken, async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user: publicUser(user) });
});

router.put('/me', verifyToken, async (req, res) => {
    try {
        const { name, newPassword } = req.body;
        const update = {};
        if (name) update.name = name;
        if (newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
            }
            update.password = await bcrypt.hash(newPassword, 10);
        }
        const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });
        res.json({ success: true, message: 'Profile updated', user: publicUser(user), token: signToken(user) });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

module.exports = router;
