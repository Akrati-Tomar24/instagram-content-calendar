import { TYPES } from '../lib/constants';

export default function Chip({ post, onOpen }) {
  return (
    <div
      className="chip"
      draggable
      style={{ background: TYPES[post.type] }}
      title={`${post.type} · ${post.status}`}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', post.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onOpen(post);
      }}
    >
      {`${post.type}: ${post.title || 'Untitled'}`}
      <small>{post.status}</small>
    </div>
  );
}
