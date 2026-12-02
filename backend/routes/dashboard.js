const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();
router.use(verifyToken);

router.get('/', async (req, res) => {
    try {
        const totalProjects = await Project.countDocuments();
        const totalTasks = await Task.countDocuments();
        const completedTasks = await Task.countDocuments({ status: 'done' });
        const overdueTasks = await Task.countDocuments({ status: { $ne: 'done' }, dueDate: { $lt: new Date() } });

        const statusAgg = await Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
        const statusCounts = { todo: 0, in_progress: 0, done: 0 };
        statusAgg.forEach((s) => { statusCounts[s._id] = s.count; });

        const upcoming = await Task.find({ status: { $ne: 'done' } })
            .populate('project', 'name')
            .populate('assignedTo', 'name avatarColor')
            .sort({ dueDate: 1 })
            .limit(6);

        const activity = await ActivityLog.find()
            .populate('user', 'name')
            .sort({ createdAt: -1 })
            .limit(6);

        res.json({
            success: true,
            stats: { totalProjects, totalTasks, completedTasks, overdueTasks, statusCounts },
            upcoming,
            activity,
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error: ' + err.message });
    }
});

module.exports = router;
