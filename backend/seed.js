/**
 * Populates the database with demo users, projects and tasks.
 * Run with: npm run seed
 * Safe to re-run — it wipes existing data first.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const ActivityLog = require('./models/ActivityLog');

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected. Wiping existing data...');

    await Promise.all([
        User.deleteMany({}),
        Project.deleteMany({}),
        Task.deleteMany({}),
        ActivityLog.deleteMany({}),
    ]);

    const [adminPass, memberPass] = await Promise.all([
        bcrypt.hash('Admin@123', 10),
        bcrypt.hash('Member@123', 10),
    ]);

    const admin = await User.create({ name: 'Shubham Singh', email: 'admin@taskflow.test', password: adminPass, role: 'admin', avatarColor: '#1B2A4A' });
    const priya = await User.create({ name: 'Priya Sharma', email: 'priya@taskflow.test', password: memberPass, role: 'member', avatarColor: '#B14A4A' });
    const rahul = await User.create({ name: 'Rahul Verma', email: 'rahul@taskflow.test', password: memberPass, role: 'member', avatarColor: '#2F7A5E' });

    const days = (n) => new Date(Date.now() + n * 86400000);

    const portal = await Project.create({ name: 'Client Portal Revamp', description: 'Rebuild the customer-facing portal with a new dashboard, billing section and support tickets.', status: 'active', deadline: days(20), createdBy: admin._id });
    const hr = await Project.create({ name: 'Internal HR Tool', description: 'Lightweight tool for leave requests and attendance tracking used by the operations team.', status: 'active', deadline: days(10), createdBy: admin._id });
    const marketing = await Project.create({ name: 'Marketing Website', description: 'Landing page refresh and blog migration for the marketing site.', status: 'on_hold', deadline: days(40), createdBy: admin._id });

    await Task.insertMany([
        { project: portal._id, title: 'Design new dashboard layout', description: 'Wireframes and high-fidelity mockups for the client dashboard.', status: 'done', priority: 'high', assignedTo: priya._id, dueDate: days(-2), createdBy: admin._id },
        { project: portal._id, title: 'Build billing API endpoints', description: 'REST endpoints for invoices, payment history and plan upgrades.', status: 'in_progress', priority: 'high', assignedTo: rahul._id, dueDate: days(3), createdBy: admin._id },
        { project: portal._id, title: 'Integrate payment gateway', description: 'Hook up Razorpay for subscription billing.', status: 'todo', priority: 'high', assignedTo: rahul._id, dueDate: days(8), createdBy: admin._id },
        { project: portal._id, title: 'Support ticket UI', description: 'Frontend for raising and tracking support tickets.', status: 'todo', priority: 'medium', assignedTo: priya._id, dueDate: days(12), createdBy: admin._id },
        { project: portal._id, title: 'Responsive QA pass', description: 'Test the full portal on mobile and tablet breakpoints.', status: 'todo', priority: 'low', assignedTo: priya._id, dueDate: days(18), createdBy: admin._id },
        { project: hr._id, title: 'Leave request form', description: 'Form + validation for employees to submit leave requests.', status: 'done', priority: 'medium', assignedTo: rahul._id, dueDate: days(-5), createdBy: admin._id },
        { project: hr._id, title: 'Approval workflow', description: 'Manager approve/reject flow with email notification.', status: 'in_progress', priority: 'medium', assignedTo: priya._id, dueDate: days(4), createdBy: admin._id },
        { project: hr._id, title: 'Attendance report export', description: 'Export monthly attendance as CSV/PDF.', status: 'todo', priority: 'low', assignedTo: rahul._id, dueDate: days(9), createdBy: admin._id },
        { project: marketing._id, title: 'Migrate blog to new CMS', description: 'Move existing posts and set up redirects.', status: 'todo', priority: 'medium', assignedTo: priya._id, dueDate: days(30), createdBy: admin._id },
        { project: marketing._id, title: 'New hero section', description: 'Refresh homepage hero with updated messaging.', status: 'in_progress', priority: 'low', assignedTo: rahul._id, dueDate: days(25), createdBy: admin._id },
    ]);

    await ActivityLog.insertMany([
        { user: priya._id, message: 'Priya Sharma marked "Design new dashboard layout" as Done' },
        { user: rahul._id, message: 'Rahul Verma moved "Build billing API endpoints" to In Progress' },
        { user: admin._id, message: 'Shubham Singh created project "Marketing Website"' },
        { user: rahul._id, message: 'Rahul Verma moved "New hero section" to In Progress' },
        { user: priya._id, message: 'Priya Sharma marked "Leave request form" as Done' },
    ]);

    console.log('✅ Seed complete!');
    console.log('   Admin login:  admin@taskflow.test / Admin@123');
    console.log('   Member login: priya@taskflow.test / Member@123');
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
});
