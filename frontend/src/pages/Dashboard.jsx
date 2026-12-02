import { useEffect, useState } from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import Layout from '../components/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate, initials, isOverdue, priorityLabel, timeAgo } from '../utils';

const STATUS_COLORS = { todo: '#8A93A6', in_progress: '#E8A33D', done: '#2F9E68' };

export default function Dashboard() {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
    }, []);

    if (loading) return <Layout title="Dashboard"><div className="loading-state">Loading dashboard…</div></Layout>;
    if (!data) return <Layout title="Dashboard"><div className="empty-state"><h3>Couldn't load dashboard</h3></div></Layout>;

    const { stats, upcoming, activity } = data;
    const chartData = [
        { name: 'To Do', value: stats.statusCounts.todo, key: 'todo' },
        { name: 'In Progress', value: stats.statusCounts.in_progress, key: 'in_progress' },
        { name: 'Done', value: stats.statusCounts.done, key: 'done' },
    ];
    const completionRate = stats.totalTasks ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0;

    return (
        <Layout title="Dashboard" subtitle={`Welcome back, ${user.name} — here's what's happening today.`}>
            <div className="stat-grid">
                <div className="stat-tile" style={{ '--bar-color': '#1B2A4A' }}>
                    <div className="stat-label">Total Projects</div>
                    <div className="stat-num">{stats.totalProjects}</div>
                    <div className="stat-sub">across the workspace</div>
                </div>
                <div className="stat-tile" style={{ '--bar-color': '#E8A33D' }}>
                    <div className="stat-label">Total Tasks</div>
                    <div className="stat-num">{stats.totalTasks}</div>
                    <div className="stat-sub">{stats.statusCounts.in_progress} in progress</div>
                </div>
                <div className="stat-tile" style={{ '--bar-color': '#2F9E68' }}>
                    <div className="stat-label">Completed</div>
                    <div className="stat-num">{stats.completedTasks}</div>
                    <div className="stat-sub">{completionRate}% completion rate</div>
                </div>
                <div className="stat-tile" style={{ '--bar-color': '#D65A5A' }}>
                    <div className="stat-label">Overdue</div>
                    <div className="stat-num">{stats.overdueTasks}</div>
                    <div className="stat-sub">needs attention</div>
                </div>
            </div>

            <div className="two-col">
                <div className="card card-pad">
                    <h2 className="section-title">Upcoming Tasks</h2>
                    {upcoming.length === 0 ? (
                        <div className="empty-state"><i className="bi bi-check2-circle"></i><h3>All caught up</h3>No open tasks right now.</div>
                    ) : (
                        <div className="table-wrap">
                            <table className="data-table">
                                <thead><tr><th>Task</th><th>Project</th><th>Assignee</th><th>Priority</th><th>Due</th></tr></thead>
                                <tbody>
                                    {upcoming.map((t) => (
                                        <tr key={t._id}>
                                            <td>{t.title}</td>
                                            <td>{t.project?.name}</td>
                                            <td>
                                                {t.assignedTo ? (
                                                    <>
                                                        <span className="avatar" style={{ background: t.assignedTo.avatarColor, width: 22, height: 22, fontSize: 9.5 }}>{initials(t.assignedTo.name)}</span> {t.assignedTo.name}
                                                    </>
                                                ) : <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}
                                            </td>
                                            <td><span className={`badge badge-${t.priority}`}><span className="badge-dot"></span>{priorityLabel(t.priority)}</span></td>
                                            <td className={isOverdue(t.dueDate, t.status) ? 'task-due overdue' : ''}>
                                                {formatDate(t.dueDate) || '—'}
                                                {isOverdue(t.dueDate, t.status) && <><br /><small>Overdue</small></>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="card card-pad">
                        <h2 className="section-title">Task Status</h2>
                        <ResponsiveContainer width="100%" height={180}>
                            <PieChart>
                                <Pie data={chartData} dataKey="value" innerRadius={55} outerRadius={75} paddingAngle={2}>
                                    {chartData.map((entry) => <Cell key={entry.key} fill={STATUS_COLORS[entry.key]} />)}
                                </Pie>
                                <Tooltip />
                                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="card card-pad">
                        <h2 className="section-title">Recent Activity</h2>
                        {activity.length === 0 ? (
                            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No activity yet.</div>
                        ) : activity.map((a) => (
                            <div className="activity-item" key={a._id}>
                                <span className="activity-dot"></span>
                                <div>
                                    {a.message}
                                    <div className="activity-time">{timeAgo(a.createdAt)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
