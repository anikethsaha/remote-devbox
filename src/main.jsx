import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const KEY = 'quietnote-notes-v1';
const initialNotes = [
  { id: 'welcome', title: 'A little space to think', body: 'Welcome to Quietnote.\n\nA simple, private place for the things you want to remember. Your notes are saved right here in this browser, so you can just open a note and begin.\n\nA few things to try:\n— Make a note for a thought you don’t want to lose\n— Keep a small list for the week\n— Come back whenever you need a quiet moment\n\nNothing to set up. Nothing to get in the way.', updatedAt: Date.now() - 840000 },
  { id: 'weekend', title: 'Weekend ideas', body: 'A few things I’d like to make time for…\n\n• Take the long way on a morning walk\n• Try that little coffee shop on the corner\n• Pick up a fresh bunch of flowers\n• Leave a little room for doing nothing', updatedAt: Date.now() - 86400000 * 2 },
  { id: 'reminders', title: 'Small reminders', body: 'Be where your feet are.\n\nDrink some water.\n\nIt’s okay if it takes a little while.', updatedAt: Date.now() - 86400000 * 5 },
];

function getNotes() {
  try { const stored = localStorage.getItem(KEY); return stored ? JSON.parse(stored) : initialNotes; }
  catch { return initialNotes; }
}
function dateLabel(timestamp) {
  const date = new Date(timestamp); const today = new Date();
  if (date.toDateString() === today.toDateString()) return `Today at ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
function snippet(body) { return body.trim().replace(/\s+/g, ' ') || 'No additional text'; }

function App() {
  const [notes, setNotes] = useState(getNotes);
  const [selectedId, setSelectedId] = useState(() => getNotes()[0]?.id ?? null);
  const [query, setQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const titleRef = useRef(null);
  const bodyRef = useRef(null);
  const selected = notes.find(note => note.id === selectedId) || null;
  const filtered = useMemo(() => [...notes].filter(n => `${n.title} ${n.body}`.toLowerCase().includes(query.toLowerCase())).sort((a,b) => b.updatedAt-a.updatedAt), [notes, query]);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(notes)); }, [notes]);
  useEffect(() => {
    if (!selected) return;
    titleRef.current.textContent = selected.title;
    bodyRef.current.textContent = selected.body;
  }, [selectedId]);

  function updateField(field, value) {
    if (!selected) return;
    setSaved(false);
    const updatedAt = Date.now();
    setNotes(current => current.map(note => note.id === selected.id ? { ...note, [field]: value, updatedAt } : note));
    window.setTimeout(() => setSaved(true), 250);
  }
  function addNote() {
    const note = { id: crypto.randomUUID(), title: 'Untitled', body: '', updatedAt: Date.now() };
    setNotes(current => [note, ...current]); setSelectedId(note.id); setQuery(''); setSidebarOpen(false);
    window.setTimeout(() => { titleRef.current?.focus(); document.getSelection()?.selectAllChildren(titleRef.current); }, 0);
  }
  function removeNote() {
    if (!selected) return;
    const remaining = notes.filter(note => note.id !== selected.id);
    setNotes(remaining); setSelectedId([...remaining].sort((a,b) => b.updatedAt-a.updatedAt)[0]?.id ?? null); setConfirmDelete(false);
  }
  function selectNote(id) { setSelectedId(id); setSidebarOpen(false); setConfirmDelete(false); }

  return <main className="app-shell">
    <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark" aria-hidden="true"><span /></div><span className="brand-name">quietnote</span><button className="mobile-close icon-button" aria-label="Close notes list" onClick={() => setSidebarOpen(false)}>×</button></div>
      <div className="sidebar-heading"><span>YOUR NOTES</span><button className="icon-button add-button" aria-label="Create note" title="New note" onClick={addNote}>+</button></div>
      <label className="search-wrap"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8"/><path d="m13.2 13.2 4 4"/></svg><input aria-label="Search notes" placeholder="Find a note…" value={query} onChange={e => setQuery(e.target.value)} /><kbd>⌘ K</kbd></label>
      <nav className="notes-list" aria-label="Your notes">
        {filtered.length ? filtered.map(note => <button key={note.id} className={`note-card ${note.id === selectedId ? 'active' : ''}`} onClick={() => selectNote(note.id)}>
          <span className="note-card-title">{note.title.trim() || 'Untitled'}</span><span className="note-card-preview">{snippet(note.body)}</span><span className="note-card-date">{dateLabel(note.updatedAt)}</span>
        </button>) : <div className="empty-search">No notes found.<br />Try another search.</div>}
      </nav>
      <div className="sidebar-footer"><span className="status-dot" />Stored on this device</div>
    </aside>
    {sidebarOpen && <button className="scrim" aria-label="Close notes list" onClick={() => setSidebarOpen(false)} />}
    <section className="workspace">
      <header className="toolbar"><button className="icon-button mobile-menu" aria-label="Show notes" onClick={() => setSidebarOpen(true)}><svg viewBox="0 0 20 20"><path d="M3 5h14M3 10h14M3 15h14" /></svg></button><div className="toolbar-location"><span>Notes</span><span className="crumb-slash">/</span><span className="current-crumb">{selected?.title.trim() || 'Untitled'}</span></div><div className="toolbar-actions"><span className="save-indicator"><i className={saved ? 'saved' : ''} />{saved ? 'Saved' : 'Saving…'}</span><span className="action-divider" />{confirmDelete ? <><span className="delete-prompt">Delete this note?</span><button className="text-button" onClick={() => setConfirmDelete(false)}>Cancel</button><button className="text-button danger" onClick={removeNote}>Delete</button></> : <button className="icon-button delete-button" aria-label="Delete note" title="Delete note" onClick={() => selected && setConfirmDelete(true)} disabled={!selected}><svg viewBox="0 0 20 20"><path d="M4.5 6h11M8 6V4h4v2m2.5 0-.6 10H6.1L5.5 6m3 3v4m3-4v4" /></svg></button>}</div></header>
      {selected ? <article className="editor"><div className="editor-meta"><span className="date-chip"><span className="tiny-calendar">▦</span>{dateLabel(selected.updatedAt)}</span></div><h1 ref={titleRef} className="note-title" contentEditable suppressContentEditableWarning role="textbox" aria-label="Note title" data-placeholder="Untitled" onInput={e => updateField('title', e.currentTarget.textContent)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); bodyRef.current?.focus(); } }} /><div ref={bodyRef} className="note-body" contentEditable suppressContentEditableWarning role="textbox" aria-label="Note content" data-placeholder="Start writing…" onInput={e => updateField('body', e.currentTarget.innerText)} /></article> : <div className="blank-state"><div className="blank-icon">✎</div><h2>A fresh page</h2><p>Make a little room for a new thought.</p><button className="primary-button" onClick={addNote}>Create a note <span>↗</span></button></div>}
      <footer className="editor-footer"><span>{selected ? `${selected.body.trim() ? selected.body.trim().split(/\s+/).length : 0} words` : 'Ready when you are'}</span><span><span className="footer-lock">⌑</span>Private by nature</span></footer>
    </section>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
