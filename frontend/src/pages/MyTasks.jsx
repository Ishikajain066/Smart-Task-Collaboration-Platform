import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import KanbanBoard from '../components/KanbanBoard';
import TaskModal from '../components/TaskModal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { statusLabel } from '../utils';

export default function MyTasks() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    function load() {
        setLoading(true);
        Promise.all([
            api.get('/tasks', { params: { assignedTo: user.id } }),
            api.get('/projects'),
            api.get('/members'),
        ]).then(([tRes, pRes, uRes]) => {
            setTasks(tRes.data.tasks);
            setProjects(pRes.data.projects);
            setUsers(uRes.data.users);
        }).finally(() => setLoading(false));
    }

    useEffect(load, [user.id]);

    async function handleMove(taskId, status) {
        setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status } : t)));
        try {
            await api.patch(`/tasks/${taskId}/move`, { status });
            showToast(`Task moved to ${statusLabel(status)}`);
        } catch (err) {
            showToast(err.response?.data?.message || 'Could not move task', 'error');
            load();
        }
    }

    async function handleSaveTask(form, taskId) {
        try {
            if (taskId) {
                await api.put(`/tasks/${taskId}`, form);
                showToast('Task updated');
            } else {
                await api.post('/tasks', form);
                showToast('Task created');
            }
            load();
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        }
    }

    async function handleDeleteTask(taskId) {
        if (!confirm('Delete this task? This cannot be undone.')) return;
        try {
            await api.delete(`/tasks/${taskId}`);
            showToast('Task deleted');
            setModalOpen(false);
            load();
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        }
    }

    return (
        <Layout
            title="My Tasks"
            subtitle={`${tasks.length} task${tasks.length === 1 ? '' : 's'} assigned to you`}
            actions={<button className="btn btn-accent" onClick={() => { setEditingTask(null); setModalOpen(true); }}><i className="bi bi-plus-lg"></i> New Task</button>}
        >
            {loading ? (
                <div className="loading-state">Loading your tasks…</div>
            ) : projects.length === 0 ? (
                <div className="empty-state card card-pad">
                    <i className="bi bi-check2-square"></i>
                    <h3>No projects yet</h3>
                    Ask an admin to create a project before adding tasks.
                </div>
            ) : (
                <KanbanBoard tasks={tasks} showProject onMove={handleMove} onEdit={(t) => { setEditingTask(t); setModalOpen(true); }} />
            )}

            <TaskModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onSave={handleSaveTask}
                onDelete={handleDeleteTask}
                task={editingTask}
                projects={projects}
                users={users}
                showProjectSelect
            />
        </Layout>
    );
}
