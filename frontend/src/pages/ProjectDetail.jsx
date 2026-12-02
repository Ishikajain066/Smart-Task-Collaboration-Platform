import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import KanbanBoard from '../components/KanbanBoard';
import TaskModal from '../components/TaskModal';
import Modal from '../components/Modal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateFull, statusLabel, toInputDate } from '../utils';

export default function ProjectDetail() {
    const { id } = useParams();
    const { isAdmin } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [editProjectOpen, setEditProjectOpen] = useState(false);
    const [editForm, setEditForm] = useState(null);

    function load() {
        setLoading(true);
        Promise.all([
            api.get(`/projects/${id}`),
            api.get('/tasks', { params: { project: id } }),
            api.get('/members'),
        ]).then(([pRes, tRes, uRes]) => {
            setProject(pRes.data.project);
            setTasks(tRes.data.tasks);
            setUsers(uRes.data.users);
        }).finally(() => setLoading(false));
    }

    useEffect(load, [id]);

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
            setTaskModalOpen(false);
            load();
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        }
    }

    async function handleSaveProject() {
        try {
            await api.put(`/projects/${id}`, editForm);
            showToast('Project updated');
            setEditProjectOpen(false);
            load();
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        }
    }

    async function handleDeleteProject() {
        if (!confirm('Delete this project and all its tasks? This cannot be undone.')) return;
        try {
            await api.delete(`/projects/${id}`);
            showToast('Project deleted');
            navigate('/projects');
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        }
    }

    if (loading) return <Layout title="Loading…"><div className="loading-state">Loading project…</div></Layout>;
    if (!project) return <Layout title="Not found"><div className="empty-state"><h3>Project not found</h3></div></Layout>;

    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;

    return (
        <Layout
            title={project.name}
            subtitle={`${total ? `${done}/${total} tasks done` : 'No tasks yet'} · ${statusLabel(project.status)}`}
            actions={
                <>
                    <button className="btn btn-outline" onClick={() => { setEditingTask(null); setTaskModalOpen(true); }}><i className="bi bi-plus-lg"></i> Add Task</button>
                    {isAdmin && (
                        <button
                            className="btn btn-icon"
                            title="Edit project"
                            onClick={() => { setEditForm({ name: project.name, description: project.description || '', status: project.status, deadline: toInputDate(project.deadline) }); setEditProjectOpen(true); }}
                        ><i className="bi bi-gear"></i></button>
                    )}
                </>
            }
        >
            <Link to="/projects" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
                <i className="bi bi-arrow-left"></i> All Projects
            </Link>

            {project.description && (
                <div className="card card-pad" style={{ marginBottom: 18 }}>
                    {project.description}
                    {project.deadline && (
                        <div style={{ marginTop: 10, fontSize: 12.5, color: 'var(--text-muted)' }}>
                            <i className="bi bi-calendar3"></i> Deadline: {formatDateFull(project.deadline)}
                        </div>
                    )}
                </div>
            )}

            <KanbanBoard tasks={tasks} showProject={false} onMove={handleMove} onEdit={(t) => { setEditingTask(t); setTaskModalOpen(true); }} />

            <TaskModal
                open={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onSave={handleSaveTask}
                onDelete={handleDeleteTask}
                task={editingTask}
                projects={[project]}
                users={users}
                fixedProjectId={project._id}
                showProjectSelect={false}
            />

            {isAdmin && editForm && (
                <Modal
                    open={editProjectOpen}
                    onClose={() => setEditProjectOpen(false)}
                    title="Edit Project"
                    footer={
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                            <button className="btn btn-danger btn-sm" onClick={handleDeleteProject}><i className="bi bi-trash"></i> Delete Project</button>
                            <div style={{ display: 'flex', gap: 10 }}>
                                <button className="btn btn-outline" onClick={() => setEditProjectOpen(false)}>Cancel</button>
                                <button className="btn btn-accent" onClick={handleSaveProject}>Save Changes</button>
                            </div>
                        </div>
                    }
                >
                    <div className="form-group">
                        <label>Project name</label>
                        <input className="form-control" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea className="form-control" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Status</label>
                            <select className="form-control" value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                                <option value="active">Active</option>
                                <option value="on_hold">On Hold</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Deadline</label>
                            <input type="date" className="form-control" value={editForm.deadline} onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })} />
                        </div>
                    </div>
                </Modal>
            )}
        </Layout>
    );
}
