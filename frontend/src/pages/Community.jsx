import { useState } from 'react';
import { communityPosts } from '../data/mockData.js';
import { IconHeart, IconMessage } from '../components/Icons.jsx';

export default function Community() {
  const [selected, setSelected] = useState(communityPosts[0].id);

  return (
    <div className="page community-layout">
      <div>
        <div className="page-head">
          <div>
            <span className="page-head__eyebrow">Community</span>
            <h1>What other travelers are saying</h1>
            <p className="page-head__sub">Real notes from people who&apos;ve planned a trip to the same place.</p>
          </div>
        </div>

        <div className="stack gap-10">
          {communityPosts.map((post) => (
            <label key={post.id} className={'community-row card' + (selected === post.id ? ' is-selected' : '')}>
              <input
                type="radio"
                name="post"
                checked={selected === post.id}
                onChange={() => setSelected(post.id)}
              />
              <span className="avatar" style={{ background: 'var(--sky-tint)', color: 'var(--sky)' }}>{post.initial}</span>
              <div className="stack" style={{ gap: 4, flex: 1 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: 13.5 }}>{post.author}</strong>
                  <span className="mono muted" style={{ fontSize: 11 }}>{post.trip}</span>
                </div>
                <p className="muted" style={{ fontSize: 13 }}>{post.body}</p>
                <div className="row gap-16" style={{ marginTop: 4 }}>
                  <span className="row gap-6 muted" style={{ fontSize: 11.5 }}><IconHeart width={13} height={13} /> 24</span>
                  <span className="row gap-6 muted" style={{ fontSize: 11.5 }}><IconMessage width={13} height={13} /> 6 replies</span>
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <aside className="community-note card card--pad">
        <span className="page-head__eyebrow">About this tab</span>
        <p style={{ fontSize: 13, lineHeight: 1.6, marginTop: 8 }}>
          The community section is where every traveler can share what
          actually happened on a trip or activity. Use the search bar,
          group-by, or filter and sort-by options up top to narrow it
          down to what&apos;s relevant to your own plans.
        </p>
      </aside>

      <style>{`
        .community-layout { display: grid; grid-template-columns: 1fr 280px; gap: 28px; align-items: flex-start; }
        .community-row {
          display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; cursor: pointer;
          transition: border-color 0.15s ease;
        }
        .community-row:hover { border-color: var(--line); }
        .community-row.is-selected { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-tint); }
        .community-row input[type="radio"] { margin-top: 4px; accent-color: var(--primary); }
        .community-note { position: sticky; top: 96px; background: var(--primary-tint); border-color: var(--primary-light); }
        @media (max-width: 900px) { .community-layout { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
