// Saves posts in this browser's localStorage.
// Data stays on the device and browser that created it.

import { TYPES, STATUSES } from './constants';

const KEY = 'instagram-calendar:posts:v1';

// Keep only well-formed posts, so corrupted or hand-edited data can't break the app.
function isValidPost(p) {
  return (
    p &&
    typeof p.id === 'string' &&
    typeof p.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
    Object.keys(TYPES).includes(p.type) &&
    STATUSES.includes(p.status) &&
    typeof p.title === 'string' &&
    typeof p.caption === 'string'
  );
}

export function loadPosts() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { posts: [], ok: true };
    const data = JSON.parse(raw);
    const list = Array.isArray(data.posts) ? data.posts.filter(isValidPost) : [];
    return { posts: list, ok: true };
  } catch (err) {
    // Storage blocked (private mode, disabled cookies) or data corrupted.
    console.warn('Could not load saved posts:', err);
    return { posts: [], ok: false };
  }
}

export function savePosts(posts) {
  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ posts, savedAt: new Date().toISOString() })
    );
    return true;
  } catch (err) {
    // Usually the browser's storage quota is full.
    console.warn('Could not save posts:', err);
    return false;
  }
}
