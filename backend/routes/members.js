const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(verifyToken);
const AVATAR_COLORS = ['#1B2A4A', '#B14A4A', '#2F7A5E', '#6B4FA0', '#B5762A'];

// Any logged-in user can fetch the member list (needed for assignee dropdowns)
router.get('/', async (req, res) => {
    try {
        const users = await User.find().select('name email role avatarColor createdAt').sort({ name: 1 });
        const withCounts = await Promise.all(users.map(async (u) => {
            const openTasks = await Task.countDocuments({ assignedTo: u._id, status: { $ne: 'done' } });
            return { ...u.toObject(), openTasks };
        }));
        res.json({ success: true, users: withCounts });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.post('/', requireAdmin, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || password.length < 6) {
            return res.status(400).json({ success: false, message: 'Name, email and a 6+ character password are required.' });
        }
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) return res.status(400).json({ success: false, message: 'A user with this email already exists.' });

        const hashed = await bcrypt.hash(password, 10);
        const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
        const user = await User.create({
            name, email: email.toLowerCase(), password: hashed,
            role: ['admin', 'member'].includes(role) ? role : 'member', avatarColor: color,
        });
        await ActivityLog.create({ user: req.user.id, message: `${req.user.name} added ${name} to the team` });
        res.json({ success: true, message: 'Team member added', user });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot remove your own account.' });
        }
        await User.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Team member removed' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

module.exports = router;
