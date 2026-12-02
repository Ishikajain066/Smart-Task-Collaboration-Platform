const express = require('express');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();
router.use(verifyToken);

const STATUSES = ['todo', 'in_progress', 'done'];

function statusLabel(s) {
    return s === 'todo' ? 'To Do' : s === 'in_progress' ? 'In Progress' : 'Done';
}

// GET tasks — optional filters: ?project=<id>  or  ?assignedTo=<id>
router.get('/', async (req, res) => {
    try {
        const filter = {};
        if (req.query.project) filter.project = req.query.project;
        if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;

        const tasks = await Task.find(filter)
            .populate('project', 'name')
            .populate('assignedTo', 'name avatarColor')
            .sort({ createdAt: -1 });
        res.json({ success: true, tasks });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { project, title, description, priority, assignedTo, dueDate } = req.body;
        if (!title?.trim() || !project) {
            return res.status(400).json({ success: false, message: 'Title and project are required.' });
        }
        const task = await Task.create({
            project, title: title.trim(), description, priority: priority || 'medium',
            assignedTo: assignedTo || null, dueDate: dueDate || null, createdBy: req.user.id,
        });
        await ActivityLog.create({ user: req.user.id, message: `${req.user.name} created task "${task.title}"` });

        const populated = await task.populate([{ path: 'project', select: 'name' }, { path: 'assignedTo', select: 'name avatarColor' }]);
        res.json({ success: true, message: 'Task created', task: populated });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { title, description, priority, assignedTo, dueDate, status } = req.body;
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { title, description, priority, assignedTo: assignedTo || null, dueDate: dueDate || null, status },
            { new: true }
        ).populate([{ path: 'project', select: 'name' }, { path: 'assignedTo', select: 'name avatarColor' }]);
        await ActivityLog.create({ user: req.user.id, message: `${req.user.name} updated task "${task.title}"` });
        res.json({ success: true, message: 'Task updated', task });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

// Quick status change — used by kanban drag & drop
router.patch('/:id/move', async (req, res) => {
    try {
        const { status } = req.body;
        if (!STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status.' });
        }
        const task = await Task.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (task) {
            await ActivityLog.create({ user: req.user.id, message: `${req.user.name} moved "${task.title}" to ${statusLabel(status)}` });
        }
        res.json({ success: true, message: 'Status updated', task });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Task deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

module.exports = router;
