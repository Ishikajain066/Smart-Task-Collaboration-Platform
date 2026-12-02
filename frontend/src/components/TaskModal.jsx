import { useEffect, useState } from 'react';
import Modal from './Modal';
import { toInputDate } from '../utils';

const EMPTY = { title: '', description: '', priority: 'medium', status: 'todo', assignedTo: '', dueDate: '', project: '' };

export default function TaskModal({ open, onClose, onSave, onDelete, task, projects, users, fixedProjectId, showProjectSelect }) {
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (task) {
            setForm({
                title: task.title || '',
                description: task.description || '',
                priority: task.priority || 'medium',
                status: task.status || 'todo',
                assignedTo: task.assignedTo?._id || task.assignedTo || '',
                dueDate: toInputDate(task.dueDate),
                project: task.project?._id || task.project || fixedProjectId || '',
            });
        } else {
            setForm({ ...EMPTY, project: fixedProjectId || (projects?.[0]?._id ?? '') });
        }
    }, [task, open, fixedProjectId, projects]);

    function update(field, value) {
        setForm((f) => ({ ...f, [field]: value }));
    }

    async function handleSave() {
        if (!form.title.trim() || !form.project) return;
        setSaving(true);
        try {
            await onSave(form, task?._id);
            onClose();
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={task ? 'Edit Task' : 'New Task'}
            footer={
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    {task ? (
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete(task._id)}><i className="bi bi-trash"></i> Delete</button>
                    ) : <span></span>}
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
                        <button className="btn btn-accent" disabled={saving} onClick={handleSave}>{saving ? 'Saving…' : 'Save Task'}</button>
                    </div>
                </div>
            }
        >
            {showProjectSelect && (
                <div className="form-group">
                    <label>Project</label>
                    <select className="form-control" value={form.project} onChange={(e) => update('project', e.target.value)}>
                        {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                </div>
            )}
            <div className="form-group">
                <label>Title</label>
                <input className="form-control" value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="e.g. Build login API" autoFocus />
            </div>
            <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Any extra detail teammates should know" />
            </div>
            <div className="form-row">
                <div className="form-group">
                    <label>Priority</label>
                    <select className="form-control" value={form.priority} onChange={(e) => update('priority', e.target.value)}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Status</label>
                    <select className="form-control" value={form.status} onChange={(e) => update('status', e.target.value)}>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                </div>
            </div>
            <div className="form-row">
                <div className="form-group">
                    <label>Assign to</label>
                    <select className="form-control" value={form.assignedTo} onChange={(e) => update('assignedTo', e.target.value)}>
                        <option value="">Unassigned</option>
                        {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label>Due date</label>
                    <input type="date" className="form-control" value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} />
                </div>
            </div>
        </Modal>
    );
}
