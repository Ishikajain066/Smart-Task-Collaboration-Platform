const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(verifyToken);

// GET all projects with task progress counts
router.get('/', async (req, res) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 }).lean();
        const withCounts = await Promise.all(projects.map(async (p) => {
            const taskCount = await Task.countDocuments({ project: p._id });
            const doneCount = await Task.countDocuments({ project: p._id, status: 'done' });
            return { ...p, taskCount, doneCount };
        }));
        res.json({ success: true, projects: withCounts });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

// GET single project
router.get('/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
        res.json({ success: true, project });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.post('/', requireAdmin, async (req, res) => {
    try {
        const { name, description, status, deadline } = req.body;
        if (!name?.trim()) return res.status(400).json({ success: false, message: 'Project name is required.' });

        const project = await Project.create({
            name: name.trim(), description, status: status || 'active',
            deadline: deadline || null, createdBy: req.user.id,
        });
        await ActivityLog.create({ user: req.user.id, message: `${req.user.name} created project "${project.name}"` });
        res.json({ success: true, message: 'Project created', project });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const { name, description, status, deadline } = req.body;
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            { name, description, status, deadline: deadline || null },
            { new: true }
        );
        res.json({ success: true, message: 'Project updated', project });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        await Task.deleteMany({ project: req.params.id });
        await Project.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Project deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

module.exports = router;
