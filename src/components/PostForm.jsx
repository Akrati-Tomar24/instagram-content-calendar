import { useState } from 'react';
import { TYPES, STATUSES } from '../lib/constants';

export default function PostForm({ post, date, onSave, onDelete, onClose }) {
  const [form, setForm] = useState({
    type: post ? post.type : 'Reel',
    status: post ? post.status : 'Idea',
    date: post ? post.date : date,
    title: post ? post.title : '',
    caption: post ? post.caption : '',
  });
  const [armed, setArmed] = useState(false);

  const set = (key) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.date) return;
    onSave({ ...form, title: form.title.trim() });
  };

  // Two-tap delete, since confirm() dialogs are unreliable in some embedded contexts
  const handleDelete = () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3000);
      return;
    }
    onDelete();
  };

  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form onSubmit={submit}>
        <h2>{post ? 'Edit post' : 'New post'}</h2>

        <div className="row">
          <label>
            Type
            <select value={form.type} onChange={set('type')}>
              {Object.keys(TYPES).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Date
          <input type="date" value={form.date} onChange={set('date')} required />
        </label>

        <label>
          Title
          <input value={form.title} onChange={set('title')} maxLength={120} required autoFocus />
        </label>

        <label>
          Caption draft
          <textarea rows={5} value={form.caption} onChange={set('caption')} />
        </label>

        <div className="actions">
          {post && (
            <button type="button" className="danger" onClick={handleDelete}>
              {armed ? 'Tap again to delete' : 'Delete'}
            </button>
          )}
          <span className="spacer" />
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary">Save</button>
        </div>
      </form>
    </div>
  );
}
