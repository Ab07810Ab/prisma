import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import { format } from 'date-fns';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onStatusChange: (id: number, status: TaskStatus) => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = { TO_DO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' };
const STATUS_CLASS: Record<TaskStatus, string> = { TO_DO: 'badge-todo', IN_PROGRESS: 'badge-inprogress', DONE: 'badge-done' };
const STATUS_NEXT: Record<TaskStatus, TaskStatus | null> = { TO_DO: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: null };
const PRIORITY_CLASS: Record<string, string> = { LOW: 'badge-low', MEDIUM: 'badge-medium', HIGH: 'badge-high' };

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }: Props) {
  const [deleting, setDeleting] = useState(false);
  const nextStatus = STATUS_NEXT[task.status];

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    setDeleting(true);
    try { await onDelete(task.id); } finally { setDeleting(false); }
  };

  return (
    <div style={styles.card} className="fade-in">
      {/* Priority stripe */}
      <div style={{ ...styles.stripe, background: task.priority === 'HIGH' ? 'var(--danger)' : task.priority === 'MEDIUM' ? 'var(--warning)' : 'var(--success)' }} />

      <div style={styles.body}>
        <div style={styles.header}>
          <h3 style={{ ...styles.title, textDecoration: task.status === 'DONE' ? 'line-through' : 'none', opacity: task.status === 'DONE' ? 0.5 : 1 }}>{task.title}</h3>
          <div style={styles.actions}>
            <button className="btn-icon" onClick={() => onEdit(task)} title="Edit">✎</button>
            <button className="btn-icon" onClick={handleDelete} disabled={deleting} title="Delete" style={{ color: 'var(--danger)' }}>
              {deleting ? '…' : '✕'}
            </button>
          </div>
        </div>

        {task.description && <p style={styles.desc}>{task.description}</p>}

        <div style={styles.meta}>
          <span className={`badge ${STATUS_CLASS[task.status]}`}>{STATUS_LABELS[task.status]}</span>
          <span className={`badge ${PRIORITY_CLASS[task.priority]}`}>{task.priority}</span>
          {task.dueDate && (
            <span style={styles.due}>
              📅 {format(new Date(task.dueDate), 'MMM d, yyyy')}
            </span>
          )}
        </div>

        {nextStatus && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onStatusChange(task.id, nextStatus)}
            style={{ marginTop: '12px', fontSize: '0.78rem' }}
          >
            → Move to {STATUS_LABELS[nextStatus]}
          </button>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: { background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', display: 'flex', transition: 'border-color 0.2s, transform 0.2s', cursor: 'default' },
  stripe: { width: '4px', flexShrink: 0 },
  body: { padding: '16px', flex: 1, minWidth: 0 },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' },
  title: { fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.4, flex: 1, wordBreak: 'break-word' },
  actions: { display: 'flex', gap: '2px', flexShrink: 0 },
  desc: { fontSize: '0.83rem', color: 'var(--text-2)', marginBottom: '12px', lineHeight: 1.5, wordBreak: 'break-word' },
  meta: { display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' },
  due: { fontSize: '0.75rem', color: 'var(--text-3)' },
};
