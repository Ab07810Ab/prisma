import React from 'react';
import { Task } from '../types';

interface Props { tasks: Task[]; }

export default function StatsBar({ tasks }: Props) {
  const todo = tasks.filter(t => t.status === 'TO_DO').length;
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const done = tasks.filter(t => t.status === 'DONE').length;
  const high = tasks.filter(t => t.priority === 'HIGH').length;

  const stats = [
    { label: 'Total', value: tasks.length, color: 'var(--accent)', bg: 'var(--accent-soft)' },
    { label: 'To Do', value: todo, color: 'var(--text-2)', bg: 'var(--bg-4)' },
    { label: 'In Progress', value: inProgress, color: 'var(--info)', bg: 'var(--info-soft)' },
    { label: 'Done', value: done, color: 'var(--success)', bg: 'var(--success-soft)' },
    { label: 'High Priority', value: high, color: 'var(--danger)', bg: 'var(--danger-soft)' },
  ];

  return (
    <div style={styles.grid}>
      {stats.map(s => (
        <div key={s.label} style={{ ...styles.stat, background: s.bg, border: `1px solid ${s.color}22` }}>
          <span style={{ ...styles.value, color: s.color }}>{s.value}</span>
          <span style={styles.label}>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '12px', marginBottom: '24px' },
  stat: { borderRadius: 'var(--radius)', padding: '16px', textAlign: 'center' },
  value: { display: 'block', fontSize: '1.8rem', fontFamily: 'var(--font-display)', fontWeight: 800, lineHeight: 1 },
  label: { display: 'block', fontSize: '0.72rem', color: 'var(--text-3)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 },
};
