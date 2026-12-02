import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (user) return <Navigate to="/dashboard" replace />;

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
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
                <h2>Plan the work. Track the progress. Ship on time.</h2>
                <p>One shared board for every project, task and teammate — built for small teams who'd rather build than manage spreadsheets.</p>
            </div>
            <div className="auth-form-side">
                <div className="auth-form-box">
                    <h1>Welcome back</h1>
                    <div className="sub">Sign in to your workspace</div>

                    {error && <div className="form-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" className="form-control" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input type="password" className="form-control" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-accent" style={{ width: '100%', justifyContent: 'center', padding: 11 }} disabled={loading}>
                            {loading ? 'Signing in…' : 'Sign in'}
                        </button>
                    </form>

                    <div className="auth-switch">Don't have an account? <Link to="/register">Create one</Link></div>

                    <div className="demo-creds">
                        <b>Demo admin</b> — admin@taskflow.test / Admin@123<br />
                        <b>Demo member</b> — priya@taskflow.test / Member@123
                    </div>
                </div>
            </div>
        </div>
    );
}
