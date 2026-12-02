import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils';

const navClass = ({ isActive }) => 'nav-item' + (isActive ? ' active' : '');

export default function Sidebar({ open, onNavigate }) {
    const { user, logout, isAdmin } = useAuth();

    return (
        <aside className={`sidebar ${open ? 'open' : ''}`}>
            <div className="brand">
                <span className="brand-mark">TF</span>
                TaskFlow
            </div>

            <div className="nav-section-label">MAIN</div>
            <NavLink to="/dashboard" className={navClass} onClick={onNavigate}><i className="bi bi-grid-1x2"></i>Dashboard</NavLink>
            <NavLink to="/projects" className={navClass} onClick={onNavigate}><i className="bi bi-kanban"></i>Projects</NavLink>
            <NavLink to="/tasks" className={navClass} onClick={onNavigate}><i className="bi bi-check2-square"></i>My Tasks</NavLink>

            {isAdmin && (
                <>
                    <div className="nav-section-label">ADMIN</div>
                    <NavLink to="/members" className={navClass} onClick={onNavigate}><i className="bi bi-people"></i>Team Members</NavLink>
                </>
            )}

            <div className="nav-section-label">ACCOUNT</div>
            <NavLink to="/profile" className={navClass} onClick={onNavigate}><i className="bi bi-person-circle"></i>Profile</NavLink>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <span className="avatar" style={{ background: user?.avatarColor }}>{initials(user?.name)}</span>
                    <div>
                        <div className="sidebar-user-name">{user?.name}</div>
                        <div className="sidebar-user-role">{user?.role}</div>
                    </div>
                </div>
                <button className="logout-link" onClick={logout}><i className="bi bi-box-arrow-left"></i> Sign out</button>
            </div>
        </aside>
    );
}
