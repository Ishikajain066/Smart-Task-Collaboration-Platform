import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('taskflow_user');
        return saved ? JSON.parse(saved) : null;
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('taskflow_token');
        if (!token) { setLoading(false); return; }
        api.get('/auth/me')
            .then((res) => {
                setUser(res.data.user);
                localStorage.setItem('taskflow_user', JSON.stringify(res.data.user));
            })
            .catch(() => {
                localStorage.removeItem('taskflow_token');
                localStorage.removeItem('taskflow_user');
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    function persist(token, user) {
        localStorage.setItem('taskflow_token', token);
        localStorage.setItem('taskflow_user', JSON.stringify(user));
        setUser(user);
    }

    async function login(email, password) {
        const res = await api.post('/auth/login', { email, password });
        persist(res.data.token, res.data.user);
        return res.data;
    }

    async function register(name, email, password) {
        const res = await api.post('/auth/register', { name, email, password });
        persist(res.data.token, res.data.user);
        return res.data;
    }

    function logout() {
        localStorage.removeItem('taskflow_token');
        localStorage.removeItem('taskflow_user');
        setUser(null);
    }

    async function updateProfile(data) {
        const res = await api.put('/auth/me', data);
        persist(res.data.token, res.data.user);
        return res.data;
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, isAdmin: user?.role === 'admin' }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
