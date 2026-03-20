import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Search, Pin, Tag } from 'lucide-react';
import { generateId, formatDate } from '../lib/storage';

const COLORS = ['', '#fef9c3', '#dcfce7', '#dbeafe', '#fce7f3', '#ede9fe'];

export default function Notes({ data, updateData, showNotification }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [activeNote, setActiveNote] = useState(null);
  const textRef = useRef();

  const notes = data.notes || [];

  const filtered = notes.filter(n =>
    !search || n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content?.toLowerCase().includes(search.toLowerCase())
  );

  const addNote = () => {
    const n = { id:generateId(), title:'Untitled note', content:'', createdAt:new Date().toISOString(), updatedAt:new Date().toISOString(), pinned:false, color:'', tags:[] };
    updateData({ notes: [n, ...notes] });
    setActiveNote(n.id);
  };

  const updateNote = (id, updates) => {
    updateData({ notes: notes.map(n => n.id===id ? {...n,...updates, updatedAt:new Date().toISOString()} : n) });
  };

  const deleteNote = (id) => {
    updateData({ notes: notes.filter(n => n.id!==id) });
    if (activeNote === id) setActiveNote(null);
    showNotification('Note deleted');
  };

  const current = notes.find(n => n.id === activeNote);
  const pinned = filtered.filter(n => n.pinned);
  const unpinned = filtered.filter(n => !n.pinned);

  return (
    <div style={{ display:'flex', height:'calc(100vh - 0px)', overflow:'hidden' }}>
      {/* Note list */}
      <div style={{ width:260, borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', background:'var(--surface)', flexShrink:0 }}>
        <div style={{ padding:'20px 14px 12px', borderBottom:'1px solid var(--border)' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:18 }}>Notes</h2>
            <button className="btn-icon" onClick={addNote}><Plus size={16}/></button>
          </div>
          <div style={{ position:'relative' }}>
            <Search size={13} style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
            <input type="text" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} style={{ paddingLeft:28, fontSize:13 }} />
          </div>
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:'8px 8px' }}>
          {notes.length === 0 && (
            <div style={{ textAlign:'center', padding:'40px 16px', color:'var(--text3)', fontSize:13 }}>
              <Pin size={24} style={{ margin:'0 auto 8px', display:'block', opacity:0.3 }} />
              No notes yet
            </div>
          )}
          {pinned.length > 0 && (
            <div style={{ fontSize:10, fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.5px', padding:'4px 6px', marginBottom:2 }}>Pinned</div>
          )}
          {[...pinned, ...unpinned].map(note => (
            <div key={note.id}
              onClick={() => setActiveNote(note.id)}
              style={{
                padding:'10px 10px', borderRadius:8, cursor:'pointer', marginBottom:2,
                background: activeNote === note.id ? 'var(--surface2)' : (note.color || 'transparent'),
                border: activeNote === note.id ? '1px solid var(--border)' : '1px solid transparent',
                transition:'all 0.1s',
              }}
              onMouseEnter={e => { if (activeNote !== note.id) e.currentTarget.style.background = 'var(--surface2)'; }}
              onMouseLeave={e => { if (activeNote !== note.id) e.currentTarget.style.background = note.color || 'transparent'; }}
            >
              <div style={{ fontSize:13, fontWeight:500, marginBottom:2, display:'flex', alignItems:'center', gap:5 }}>
                {note.pinned && <Pin size={10} color="var(--accent)"/>}
                <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{note.title || 'Untitled'}</span>
              </div>
              <div style={{ fontSize:11, color:'var(--text3)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {note.content?.slice(0,60) || 'Empty note'}
              </div>
              <div style={{ fontSize:10, color:'var(--text3)', marginTop:3 }}>
                {formatDate(note.updatedAt || note.createdAt)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor */}
      {current ? (
        <div style={{ flex:1, display:'flex', flexDirection:'column', background: current.color || 'var(--bg)' }}>
          {/* Note toolbar */}
          <div style={{ display:'flex', alignItems:'center', gap:8, padding:'12px 24px', borderBottom:'1px solid var(--border)', background:'var(--surface)' }}>
            <input
              type="text"
              value={current.title}
              onChange={e => updateNote(current.id, { title: e.target.value })}
              style={{ flex:1, border:'none', background:'transparent', fontSize:16, fontWeight:600, outline:'none', padding:0, fontFamily:'var(--font-body)' }}
              placeholder="Note title…"
            />
            <div style={{ display:'flex', gap:4, alignItems:'center' }}>
              {/* Color picker */}
              {COLORS.map(c => (
                <div key={c} onClick={() => updateNote(current.id, { color: c })}
                  style={{ width:14, height:14, borderRadius:'50%', background: c || 'var(--surface2)', cursor:'pointer', border: current.color === c ? '2px solid var(--text)' : '1px solid var(--border)', flexShrink:0 }} />
              ))}
              <div style={{ width:1, height:16, background:'var(--border)', margin:'0 4px' }} />
              <button className="btn-icon" onClick={() => updateNote(current.id, { pinned: !current.pinned })} title="Pin note">
                <Pin size={14} color={current.pinned ? 'var(--accent)' : 'var(--text3)'} />
              </button>
              <button className="btn-icon" onClick={() => deleteNote(current.id)}><Trash2 size={14}/></button>
            </div>
          </div>

          {/* Tags */}
          <div style={{ padding:'8px 24px', borderBottom:'1px solid var(--border)', background:'var(--surface)', display:'flex', alignItems:'center', gap:8 }}>
            <Tag size={12} color="var(--text3)" />
            <input
              type="text"
              placeholder="Add tags, comma separated…"
              value={current.tags?.join(', ') || ''}
              onChange={e => updateNote(current.id, { tags: e.target.value.split(',').map(t=>t.trim()).filter(Boolean) })}
              style={{ border:'none', background:'transparent', outline:'none', fontSize:12, color:'var(--text2)', padding:0 }}
            />
            {current.tags?.map((tag,i) => (
              <span key={i} className="tag tag-gray">{tag}</span>
            ))}
          </div>

          {/* Content */}
          <textarea
            ref={textRef}
            value={current.content}
            onChange={e => updateNote(current.id, { content: e.target.value })}
            placeholder="Start writing… (supports plain text)"
            style={{
              flex:1, border:'none', background:'transparent', outline:'none',
              padding:'24px', fontSize:15, lineHeight:1.8, resize:'none',
              color:'var(--text)', fontFamily:'var(--font-body)',
            }}
          />

          {/* Footer */}
          <div style={{ padding:'8px 24px', borderTop:'1px solid var(--border)', fontSize:11, color:'var(--text3)', background:'var(--surface)', display:'flex', gap:16 }}>
            <span>{current.content?.length || 0} characters</span>
            <span>{current.content?.split(/\s+/).filter(Boolean).length || 0} words</span>
            <span>Updated {formatDate(current.updatedAt)}</span>
          </div>
        </div>
      ) : (
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:12, color:'var(--text3)' }}>
          <div style={{ opacity:0.3, fontSize:48 }}>📝</div>
          <p style={{ fontSize:14 }}>Select a note or create a new one</p>
          <button className="btn btn-secondary" onClick={addNote}><Plus size={14}/> New note</button>
        </div>
      )}
    </div>
  );
}
