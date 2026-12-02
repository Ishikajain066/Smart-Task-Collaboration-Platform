import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials, formatDateFull } from '../utils';

const EMPTY = { name: '', email: '', password: '', role: 'member' };

export default function Members() {
    const { user: currentUser } = useAuth();
    const { showToast } = useToast();
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);

    function load() {
        setLoading(true);
        api.get('/members').then((res) => setMembers(res.data.users)).finally(() => setLoading(false));
    }
    useEffect(load, []);

    async function handleAdd() {
        if (!form.name || !form.email || form.password.length < 6) return;
        setSaving(true);
        try {
            await api.post('/members', form);
            showToast('Team member added');
            setModalOpen(false);
            setForm(EMPTY);
            load();
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        } finally {
            setSaving(false);
        }
    }

    async function handleRemove(id, name) {
        if (!confirm(`Remove ${name} from the workspace?`)) return;
        try {
            await api.delete(`/members/${id}`);
            showToast('Team member removed');
            load();
        } catch (err) {
            showToast(err.response?.data?.message || 'Something went wrong', 'error');
        }
    }

    return (
        <Layout
            title="Team Members"
            subtitle={`${members.length} people in the workspace`}
            actions={<button className="btn btn-accent" onClick={() => setModalOpen(true)}><i className="bi bi-person-plus"></i> Add Member</button>}
        >
            <div className="card">
                <div className="table-wrap">
                    <table className="data-table">
                        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Open Tasks</th><th>Joined</th><th></th></tr></thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</td></tr>
                            ) : members.map((m) => (
                                <tr key={m._id}>
                                    <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span className="avatar" style={{ background: m.avatarColor }}>{initials(m.name)}</span>
                                        {m.name}
                                        {m._id === currentUser.id && <span style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>(you)</span>}
                                    </td>
                                    <td>{m.email}</td>
                                    <td><span className={`badge ${m.role === 'admin' ? 'badge-high' : 'badge-todo'}`}>{m.role.charAt(0).toUpperCase() + m.role.slice(1)}</span></td>
                                    <td>{m.openTasks}</td>
                                    <td>{formatDateFull(m.createdAt)}</td>
                                    <td>
                                        {m._id !== currentUser.id && (
                                            <button className="btn btn-icon" onClick={() => handleRemove(m._id, m.name)}><i className="bi bi-trash"></i></button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Add Team Member"
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button className="btn btn-accent" disabled={saving} onClick={handleAdd}>{saving ? 'Adding…' : 'Add Member'}</button>
                    </>
                }
            >
                <div className="form-group">
                    <label>Full name</label>
                    <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
                </div>
                <div className="form-group">
                    <label>Email</label>
                    <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Temporary password</label>
                        <input type="password" className="form-control" placeholder="At least 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Role</label>
                        <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>
            </Modal>
        </Layout>
    );
}
