import React from 'react';
import { TaskStatus, TaskPriority } from '../types';

interface Props {
  status: TaskStatus | '';
  priority: TaskPriority | '';
  onStatusChange: (v: TaskStatus | '') => void;
  onPriorityChange: (v: TaskPriority | '') => void;
  onClear: () => void;
  search: string;
  onSearchChange: (v: string) => void;
}

export default function FilterBar({ status, priority, onStatusChange, onPriorityChange, onClear, search, onSearchChange }: Props) {
  const hasFilters = status || priority || search;

  return (
    <div style={styles.bar}>
      <input
        type="text" placeholder="🔍  Search tasks..."
        value={search} onChange={e => onSearchChange(e.target.value)}
        style={{ ...styles.search }}
      />
      <select value={status} onChange={e => onStatusChange(e.target.value as TaskStatus | '')}>
        <option value="">All Status</option>
        <option value="TO_DO">To Do</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="DONE">Done</option>
      </select>
      <select value={priority} onChange={e => onPriorityChange(e.target.value as TaskPriority | '')}>
        <option value="">All Priority</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
      </select>
      {hasFilters && (
        <button className="btn btn-ghost btn-sm" onClick={onClear} style={{ whiteSpace: 'nowrap' }}>
          ✕ Clear
        </button>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  bar: { display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' },
  search: { flex: 1, minWidth: '200px' },
};
