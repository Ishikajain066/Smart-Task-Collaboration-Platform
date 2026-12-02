import { formatDate, initials, isOverdue, priorityLabel } from '../utils';

export default function TaskCard({ task, showProject, onDragStart, onEdit }) {
    const overdue = isOverdue(task.dueDate, task.status);
    return (
        <div
            className="task-card"
            draggable
            onDragStart={(e) => onDragStart(e, task)}
        >
            {showProject && task.project && <div className="task-card-project">{task.project.name}</div>}
            <div className="task-card-top">
                <h4>{task.title}</h4>
                <button className="task-menu-btn" onClick={() => onEdit(task)}><i className="bi bi-pencil"></i></button>
            </div>
            <span className={`badge badge-${task.priority}`}><span className="badge-dot"></span>{priorityLabel(task.priority)}</span>
            <div className="task-card-foot">
                <span className={`task-due ${overdue ? 'overdue' : ''}`}>
                    <i className="bi bi-calendar3"></i> {formatDate(task.dueDate) || 'No date'}
                </span>
                {task.assignedTo && (
                    <span className="avatar" style={{ background: task.assignedTo.avatarColor }} title={task.assignedTo.name}>
                        {initials(task.assignedTo.name)}
                    </span>
                )}
            </div>
        </div>
    );
}
