import { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials } from '../utils';

export default function Profile() {
    const { user, updateProfile } = useAuth();
    const { showToast } = useToast();
    const [name, setName] = useState(user.name);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (!name.trim()) { setError('Name cannot be empty.'); return; }
        if (newPassword && newPassword.length < 6) { setError('New password must be at least 6 characters.'); return; }
        if (newPassword && newPassword !== confirmPassword) { setError('New passwords do not match.'); return; }

        setSaving(true);
        try {
            await updateProfile({ name, newPassword: newPassword || undefined });
            showToast('Profile updated successfully');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <Layout title="Profile" subtitle="Manage your account details">
            <div className="card card-pad" style={{ maxWidth: 480 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
                    <span className="avatar" style={{ background: user.avatarColor, width: 52, height: 52, fontSize: 18 }}>{initials(user.name)}</span>
                    <div>
                        <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{user.name}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{user.email} · {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</div>
                    </div>
                </div>

                {error && <div className="form-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full name</label>
                        <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input className="form-control" value={user.email} disabled />
                        <div className="form-hint">Email cannot be changed.</div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>New password</label>
                            <input type="password" className="form-control" placeholder="Leave blank to keep current" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Confirm new password</label>
                            <input type="password" className="form-control" placeholder="Repeat new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                        </div>
                    </div>
                    <button type="submit" className="btn btn-accent" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
                </form>
            </div>
        </Layout>
    );
}
