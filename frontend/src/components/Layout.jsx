import { useState } from 'react';
import Sidebar from './Sidebar';

export default function Layout({ title, subtitle, actions, children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="app-shell">
            <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
            <div className="main">
                <div className="topbar">
                    <div>
                        <button className="menu-toggle" onClick={() => setSidebarOpen((o) => !o)}>
                            <i className="bi bi-list"></i>
                        </button>
                        <h1>{title}</h1>
                        {subtitle && <div className="subtitle">{subtitle}</div>}
                    </div>
                    <div className="topbar-actions">{actions}</div>
                </div>
                <div className="content">{children}</div>
            </div>
        </div>
    );
}
