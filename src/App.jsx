import { useEffect, useMemo, useState } from 'react';
import Chip from './components/Chip';
import PostForm from './components/PostForm';
import { TYPES, STATUSES } from './lib/constants';
import { loadPosts, savePosts } from './lib/storage';

const pad = (n) => String(n).padStart(2, '0');
const toIso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export default function App() {
  const now = new Date();
  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [posts, setPosts] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editor, setEditor] = useState(null); // { id } to edit, { id: null, date } to add
  const [dragOver, setDragOver] = useState(null);
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);

  // Load saved posts once on startup
  useEffect(() => {
    const { posts: saved, ok } = loadPosts();
    setPosts(saved);
    setStatus(ok ? '' : 'Could not read saved posts in this browser.');
    setReady(true);
  }, []);

  // Save after every change, but never before the initial load has finished
  useEffect(() => {
    if (!ready) return;
    const ok = savePosts(posts);
    setStatus(ok ? 'All changes saved in this browser' : 'Could not save. Storage may be full.');
  }, [posts, ready]);

  const monthLabel = new Date(year, month, 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  const monthPrefix = `${year}-${pad(month + 1)}`;
  const monthCount = posts.filter((p) => p.date.startsWith(monthPrefix)).length;

  // Group the filtered posts by date for quick lookup in the grid
  const postsByDate = useMemo(() => {
    const map = {};
    posts
      .filter((p) => (typeFilter === 'all' || p.type === typeFilter))
      .filter((p) => (statusFilter === 'all' || p.status === statusFilter))
      .forEach((p) => {
        (map[p.date] = map[p.date] || []).push(p);
      });
    return map;
  }, [posts, typeFilter, statusFilter]);

  // Build the grid: blank cells before the 1st, then each day of the month
  const cells = [];
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < firstWeekday; i++) cells.push({ blank: true, key: `blank-${i}` });
  for (let d = 1; d <= daysInMonth; d++) {
    const date = toIso(year, month, d);
    cells.push({ key: date, date, day: d });
  }

  const shiftMonth = (delta) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  };

  const movePost = (id, date) => {
    if (!id) return;
    setPosts((list) =>
      list.map((p) => (p.id === id && p.date !== date ? { ...p, date } : p))
    );
  };

  const savePost = (data) => {
    if (editor && editor.id) {
      setPosts((list) => list.map((p) => (p.id === editor.id ? { ...p, ...data } : p)));
    } else {
      setPosts((list) => [...list, { id: uid(), ...data }]);
    }
    setEditor(null);
  };

  const deletePost = () => {
    setPosts((list) => list.filter((p) => p.id !== editor.id));
    setEditor(null);
  };

  const editingPost = editor && editor.id ? posts.find((p) => p.id === editor.id) : null;

  return (
    <div>
      <header>
        <div className="nav">
          <button onClick={() => shiftMonth(-1)} aria-label="Previous month">←</button>
          <h1>{monthLabel}</h1>
          <button onClick={() => shiftMonth(1)} aria-label="Next month">→</button>
        </div>
        <div className="counter">
          {monthCount} post{monthCount === 1 ? '' : 's'} planned this month
        </div>
        <button className="primary" onClick={() => setEditor({ id: null, date: null })}>
          + New post
        </button>
      </header>

      <div className="filters">
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by type">
          <option value="all">All types</option>
          {Object.keys(TYPES).map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <div className="legend">
          {Object.keys(TYPES).map((t) => (
            <span key={t}>
              <i style={{ background: TYPES[t] }} />
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="weekdays">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid">
        {cells.map((c) =>
          c.blank ? (
            <div key={c.key} className="cell blank" />
          ) : (
            <div
              key={c.key}
              className={
                'cell' +
                (c.date === todayIso ? ' today' : '') +
                (dragOver === c.date ? ' over' : '')
              }
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOver !== c.date) setDragOver(c.date);
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(null);
                movePost(e.dataTransfer.getData('text/plain'), c.date);
              }}
              onDoubleClick={(e) => {
                if (e.target === e.currentTarget || e.target.dataset.day) {
                  setEditor({ id: null, date: c.date });
                }
              }}
            >
              <div className="dhead">
                <span className="dnum" data-day="1">{c.day}</span>
                <button
                  className="add"
                  title="Add post on this day"
                  onClick={() => setEditor({ id: null, date: c.date })}
                >
                  +
                </button>
              </div>
              {(postsByDate[c.date] || []).map((p) => (
                <Chip key={p.id} post={p} onOpen={(post) => setEditor({ id: post.id })} />
              ))}
            </div>
          )
        )}
      </div>

      <div id="status">{status}</div>

      {editor && (
        <PostForm
          key={editor.id || 'new'}
          post={editingPost}
          date={editor.date || todayIso}
          onSave={savePost}
          onDelete={deletePost}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
