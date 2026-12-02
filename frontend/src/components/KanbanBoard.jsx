import { useState } from 'react';
import TaskCard from './TaskCard';

const COLUMNS = [
    { key: 'todo', label: 'To Do', color: 'var(--todo)' },
    { key: 'in_progress', label: 'In Progress', color: 'var(--progress)' },
    { key: 'done', label: 'Done', color: 'var(--done)' },
];

export default function KanbanBoard({ tasks, showProject, onMove, onEdit }) {
    const [dragOverCol, setDragOverCol] = useState(null);

    function handleDragStart(e, task) {
        e.dataTransfer.setData('text/plain', task._id);
    }

    function handleDrop(e, status) {
        e.preventDefault();
        setDragOverCol(null);
        const id = e.dataTransfer.getData('text/plain');
        const task = tasks.find((t) => t._id === id);
        if (task && task.status !== status) onMove(id, status);
    }

    const grouped = { todo: [], in_progress: [], done: [] };
    tasks.forEach((t) => grouped[t.status]?.push(t));

    return (
        <div className="board">
            {COLUMNS.map((col) => (
                <div
                    key={col.key}
                    className={`board-col ${dragOverCol === col.key ? 'drag-over' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOverCol(col.key); }}
                    onDragLeave={() => setDragOverCol(null)}
                    onDrop={(e) => handleDrop(e, col.key)}
                >
                    <div className="board-col-head">
                        <div className="board-col-title">
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.color, display: 'inline-block' }}></span>
                            {col.label}
                        </div>
                        <span className="board-count">{grouped[col.key].length}</span>
                    </div>
                    <div>
                        {grouped[col.key].map((task) => (
                            <TaskCard key={task._id} task={task} showProject={showProject} onDragStart={handleDragStart} onEdit={onEdit} />
                        ))}
                        {grouped[col.key].length === 0 && (
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, padding: '16px 4px' }}>No tasks</div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
