import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import StatsBar from '../components/StatsBar';
import FilterBar from '../components/FilterBar';
import { useTasks } from '../hooks/useTasks';
import { Task, TaskStatus, TaskPriority, CreateTaskData, UpdateTaskData } from '../types';

type SortKey = 'createdAt' | 'dueDate' | 'priority' | 'title';
const PRIORITY_ORDER: Record<TaskPriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

export default function DashboardPage() {
  const { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('createdAt');

  const load = useCallback(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data: CreateTaskData | UpdateTaskData) => {
    await createTask(data as CreateTaskData);
    toast.success('Task created!');
  };

  const handleUpdate = async (data: CreateTaskData | UpdateTaskData) => {
    if (!editingTask) return;
    await updateTask(editingTask.id, data as UpdateTaskData);
    toast.success('Task updated!');
    setEditingTask(null);
  };

  const handleDelete = async (id: number) => {
    await deleteTask(id);
    toast.success('Task deleted.');
  };

  const handleStatusChange = async (id: number, status: TaskStatus) => {
    await updateTask(id, { status });
    toast.success(`Moved to ${status.replace('_', ' ')}`);
  };

  // Filter + search + sort client-side
  const visible = tasks
    .filter(t => !statusFilter || t.status === statusFilter)
    .filter(t => !priorityFilter || t.priority === priorityFilter)
    .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'priority') return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1; if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const grouped = {
    TO_DO: visible.filter(t => t.status === 'TO_DO'),
    IN_PROGRESS: visible.filter(t => t.status === 'IN_PROGRESS'),
    DONE: visible.filter(t => t.status === 'DONE'),
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <main style={styles.main}>
        <div style={styles.container}>
          {/* Header */}
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>My Tasks</h1>
              <p style={styles.subtitle}>Track, prioritise, and ship your work.</p>
            </div>
            <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowForm(true); }}>
              + New Task
            </button>
          </div>

          {/* Stats */}
          <StatsBar tasks={tasks} />

          {/* Filters + Sort */}
          <div style={styles.controls}>
            <FilterBar
              status={statusFilter} priority={priorityFilter}
              onStatusChange={setStatusFilter} onPriorityChange={setPriorityFilter}
              onClear={() => { setStatusFilter(''); setPriorityFilter(''); setSearch(''); }}
              search={search} onSearchChange={setSearch}
            />
            <div style={styles.sortRow}>
              <span style={styles.sortLabel}>Sort by:</span>
              {(['createdAt', 'dueDate', 'priority', 'title'] as SortKey[]).map(k => (
                <button key={k} className={`btn btn-sm ${sortBy === k ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setSortBy(k)} style={{ textTransform: 'capitalize' }}>
                  {k === 'createdAt' ? 'Newest' : k === 'dueDate' ? 'Due Date' : k}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && <div style={styles.errorBox}>⚠ {error}</div>}

          {/* Loading */}
          {loading && (
            <div style={styles.loadingBox}>
              <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
              <span style={{ color: 'var(--text-2)' }}>Loading tasks…</span>
            </div>
          )}

          {/* Kanban columns */}
          {!loading && (
            <div style={styles.kanban}>
              {Object.entries(grouped).map(([status, colTasks]) => (
                <div key={status} style={styles.column}>
                  <div style={styles.colHeader}>
                    <span style={styles.colTitle}>
                      {status === 'TO_DO' ? '📋 To Do' : status === 'IN_PROGRESS' ? '⚡ In Progress' : '✅ Done'}
                    </span>
                    <span style={styles.colCount}>{colTasks.length}</span>
                  </div>
                  <div style={styles.colBody}>
                    {colTasks.length === 0 ? (
                      <div style={styles.emptyCol}>No tasks here</div>
                    ) : (
                      colTasks.map(task => (
                        <TaskCard
                          key={task.id} task={task}
                          onEdit={t => { setEditingTask(t); setShowForm(true); }}
                          onDelete={handleDelete}
                          onStatusChange={handleStatusChange}
                        />
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  main: { flex: 1, padding: '32px 24px' },
  container: { maxWidth: '1200px', margin: '0 auto' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' },
  title: { fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, marginBottom: '4px' },
  subtitle: { color: 'var(--text-2)', fontSize: '0.875rem' },
  controls: { marginBottom: '8px' },
  sortRow: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' },
  sortLabel: { fontSize: '0.8rem', color: 'var(--text-3)', marginRight: '4px' },
  errorBox: { background: 'var(--danger-soft)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', color: 'var(--danger)', marginBottom: '16px', fontSize: '0.875rem' },
  loadingBox: { display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'center', padding: '80px 0' },
  kanban: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' },
  column: { background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', minHeight: '400px', display: 'flex', flexDirection: 'column' },
  colHeader: { padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-3)' },
  colTitle: { fontSize: '0.875rem', fontWeight: 600 },
  colCount: { background: 'var(--bg-4)', color: 'var(--text-2)', borderRadius: '999px', padding: '2px 8px', fontSize: '0.75rem', fontWeight: 600 },
  colBody: { padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 },
  emptyCol: { textAlign: 'center', color: 'var(--text-3)', fontSize: '0.8rem', padding: '40px 0' },
};
