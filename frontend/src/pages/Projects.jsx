import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateFull, statusLabel } from '../utils';

const EMPTY = { name: '', description: '', status: 'active', deadline: '' };

export default function Projects() {
    const { isAdmin } = useAuth();
    const { showToast } = useToast();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);

    function load() {
        setLoading(true);
        api.get('/projects').then((res) => setProjects(res.data.projects)).finally(() => setLoading(false));
    }

    useEffect(load, []);

    async function handleCreate() {
        if (!form.name.trim()) return;
        setSaving(true);
        try {
            await api.post('/projects', form);
            showToast('Project created');
            setModalOpen(false);
            setForm(EMPTY);
            load();
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        } finally {
            setSaving(false);
        }
    }

    return (
        <Layout
            title="Projects"
            subtitle={`${projects.length} project${projects.length === 1 ? '' : 's'} in the workspace`}
            actions={isAdmin && <button className="btn btn-accent" onClick={() => setModalOpen(true)}><i className="bi bi-plus-lg"></i> New Project</button>}
        >
            {loading ? (
                <div className="loading-state">Loading projects…</div>
            ) : projects.length === 0 ? (
                <div className="empty-state card card-pad">
                    <i className="bi bi-kanban"></i>
                    <h3>No projects yet</h3>
                    {isAdmin ? 'Create your first project to start assigning tasks.' : 'Ask an admin to create a project.'}
                </div>
            ) : (
                <div className="project-grid">
                    {projects.map((p) => {
                        const pct = p.taskCount ? Math.round((p.doneCount / p.taskCount) * 100) : 0;
                        return (
                            <Link key={p._id} to={`/projects/${p._id}`} className={`project-card status-${p.status}`}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3>{p.name}</h3>
                                    <span className={`badge badge-${p.status}`}><span className="badge-dot"></span>{statusLabel(p.status)}</span>
                                </div>
                                <div className="project-desc">{(p.description || '').slice(0, 100)}{(p.description || '').length > 100 ? '…' : ''}</div>
                                <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }}></div></div>
                                <div className="project-meta">
                                    <span>{p.doneCount}/{p.taskCount} tasks done</span>
                                    <span>{p.deadline && <><i className="bi bi-calendar3"></i> {formatDateFull(p.deadline)}</>}</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="New Project"
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button className="btn btn-accent" disabled={saving} onClick={handleCreate}>{saving ? 'Creating…' : 'Create Project'}</button>
                    </>
                }
            >
                <div className="form-group">
                    <label>Project name</label>
                    <input className="form-control" placeholder="e.g. Client Portal Revamp" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
                </div>
                <div className="form-group">
                    <label>Description</label>
                    <textarea className="form-control" placeholder="What is this project about?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Status</label>
                        <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                            <option value="active">Active</option>
                            <option value="on_hold">On Hold</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Deadline</label>
                        <input type="date" className="form-control" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                    </div>
                </div>
            </Modal>
        </Layout>
    );
}
