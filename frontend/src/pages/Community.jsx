import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { IconHeart, IconMessage } from '../components/Icons.jsx';

export default function Community() {
  const [posts, setPosts] = useState([]); const [error, setError] = useState('');
  useEffect(() => { api.community().then((result) => setPosts(result.posts)).catch((err) => setError(err.message)); }, []);
  return <div className="page community-layout"><div><div className="page-head"><div><span className="page-head__eyebrow">Community</span><h1>What other travelers are saying</h1><p className="page-head__sub">Notes shared by travelers using GlobeTrotter.</p></div></div>{error && <p className="error-text">{error}</p>}{posts.length === 0 && !error && <div className="card card--pad empty-state"><h3>No community posts yet</h3><p>Be the first traveler to share a trip.</p></div>}<div className="stack gap-10">{posts.map((post) => <article key={post.id} className="community-row card"><span className="avatar">{post.author_name?.slice(0, 2).toUpperCase() || 'TR'}</span><div className="stack" style={{ gap: 4, flex: 1 }}><strong>{post.title}</strong><p className="muted">{post.content}</p><div className="row gap-16 muted" style={{ fontSize: 11.5 }}><span><IconHeart width={13} height={13} /> {post.likes_count}</span><span><IconMessage width={13} height={13} /> Community post</span></div></div></article>)}</div></div></div>;
}
