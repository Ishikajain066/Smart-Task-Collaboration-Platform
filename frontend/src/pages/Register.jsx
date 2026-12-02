import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const { register, user } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (user) return <Navigate to="/dashboard" replace />;

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (password !== confirm) { setError('Passwords do not match.'); return; }
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

        setLoading(true);
        try {
            await register(name, email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-shell">
            <div className="auth-visual">
                <div className="brand"><span className="brand-mark" style={{ background: 'linear-gradient(135deg,#E8A33D,#F4C374)' }}>TF</span> TaskFlow</div>
                <h2>Bring your team onto one board in under a minute.</h2>
                <p>Create projects, assign tasks and watch progress move from To Do to Done in real time.</p>
            </div>
            <div className="auth-form-side">
                <div className="auth-form-box">
                    <h1>Create your account</h1>
                    <div className="sub">Join as a team member</div>

                    {error && <div className="form-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Full name</label>
                            <input className="form-control" placeholder="Ishika Jain" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" className="form-control" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Password</label>
                                <input type="password" className="form-control" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Confirm</label>
                                <input type="password" className="form-control" placeholder="Repeat password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-accent" style={{ width: '100%', justifyContent: 'center', padding: 11 }} disabled={loading}>
                            {loading ? 'Creating…' : 'Create account'}
                        </button>
                    </form>

                    <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
                </div>
            </div>
        </div>
    );
}
