import React, { useState } from 'react';
import { Plus, Trash2, Zap, ChevronDown, Search, Calendar, Clock } from 'lucide-react';
import { generateId, getTodayKey } from '../lib/storage';
import { breakdownTask } from '../lib/ai';

const PRIORITIES = ['high','medium','low'];
const FILTERS = ['all','today','upcoming','completed'];

export default function Tasks({ data, updateData, showNotification, completeTask }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [aiBreakdown, setAiBreakdown] = useState(null);
  const [aiLoading, setAiLoading] = useState(null);
  const todayKey = getTodayKey();

  const filtered = data.tasks.filter(t => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'today') return !t.completed && t.dueDate === todayKey;
    if (filter === 'upcoming') return !t.completed && (!t.dueDate || t.dueDate >= todayKey);
    if (filter === 'completed') return t.completed;
    return filter === 'all';
  });

  const addTask = (task) => {
    const newTask = { id: generateId(), completed: false, createdAt: new Date().toISOString(), ...task };
    updateData({ tasks: [...data.tasks, newTask] });
    setShowAdd(false);
    showNotification('Task added');
  };

  const deleteTask = (id) => {
    updateData({ tasks: data.tasks.filter(t => t.id !== id) });
    showNotification('Task deleted');
  };

  const updateTask = (id, updates) => {
    updateData({ tasks: data.tasks.map(t => t.id === id ? { ...t, ...updates } : t) });
  };

  const breakdown = async (task) => {
    if (!data.settings.apiKey) { showNotification('Add API key in Settings', 'error'); return; }
    setAiLoading(task.id);
    try {
      const result = await breakdownTask(data.settings.apiKey, task);
      setAiBreakdown({ task, result });
      // Save subtasks
      updateTask(task.id, { subtasks: result.subtasks, estimatedTime: result.totalTime });
    } catch(e) { showNotification('AI failed: ' + e.message, 'error'); }
    setAiLoading(null);
  };

  const pending = data.tasks.filter(t => !t.completed).length;
  const done = data.tasks.filter(t => t.completed).length;

  return (
    <div style={{ padding:'32px 36px', maxWidth:860 }}>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:300, marginBottom:4 }}>Tasks</h1>
          <p style={{ color:'var(--text2)', fontSize:13 }}>{pending} pending · {done} completed</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={15} /> Add task
        </button>
      </div>

      {/* Search & filter */}
      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        <div style={{ flex:1, position:'relative' }}>
          <Search size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
          <input type="text" placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft:32 }} />
        </div>
        <div style={{ display:'flex', gap:4, background:'var(--surface2)', borderRadius:8, padding:3 }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding:'5px 12px', borderRadius:5, border:'none', fontSize:12, fontWeight:500, cursor:'pointer',
                background: filter === f ? 'var(--surface)' : 'transparent',
                color: filter === f ? 'var(--text)' : 'var(--text2)',
                boxShadow: filter === f ? 'var(--shadow-sm)' : 'none',
                transition:'all 0.15s', fontFamily:'var(--font-body)' }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
        {filtered.length === 0 && (
          <div className="empty-state"><CheckSquareIcon /><h3>No tasks here</h3><p style={{ color:'var(--text3)', fontSize:13 }}>Add a task to get started</p></div>
        )}
        {filtered.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onComplete={() => completeTask(task.id)}
            onDelete={() => deleteTask(task.id)}
            onUpdate={(u) => updateTask(task.id, u)}
            onBreakdown={() => breakdown(task)}
            aiLoading={aiLoading === task.id}
            showApiKey={!!data.settings.apiKey}
          />
        ))}
      </div>

      {/* Add task modal */}
      {showAdd && <TaskModal onSave={addTask} onClose={() => setShowAdd(false)} projects={data.projects} />}

      {/* AI Breakdown result */}
      {aiBreakdown && (
        <div className="modal-overlay" onClick={() => setAiBreakdown(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:19 }}>AI Task Breakdown</h3>
              <button className="btn-icon" onClick={() => setAiBreakdown(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize:13, color:'var(--text2)', marginBottom:14 }}>{aiBreakdown.result.approach}</p>
              <p style={{ fontSize:12, color:'var(--text3)', marginBottom:10 }}>Total: ~{aiBreakdown.result.totalTime} min</p>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {aiBreakdown.result.subtasks?.map((s, i) => (
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'8px 12px', background:'var(--surface2)', borderRadius:7 }}>
                    <span style={{ fontSize:13 }}>{i+1}. {s.title}</span>
                    <span style={{ fontSize:12, color:'var(--text3)' }}>{s.estimatedMinutes}m</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setAiBreakdown(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onComplete, onDelete, onUpdate, onBreakdown, aiLoading, showApiKey }) {
  const [open, setOpen] = useState(false);
  const overdue = task.dueDate && !task.completed && task.dueDate < getTodayKey();

  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:9, overflow:'hidden', marginBottom:2 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', cursor:'pointer' }} onClick={() => setOpen(!open)}>
        <div className={`checkbox ${task.completed ? 'checked' : ''}`} onClick={e => { e.stopPropagation(); onComplete(); }}>
          {task.completed && <svg width="9" height="7" fill="none" viewBox="0 0 9 7"><path d="M1 3.5l2.5 2.5L8 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        </div>
        <span style={{ flex:1, fontSize:14, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--text3)' : 'var(--text)', fontWeight:500 }}>
          {task.title}
        </span>
        {task.project && <span className="tag tag-purple">{task.project}</span>}
        {task.dueDate && (
          <span style={{ fontSize:11, display:'flex', alignItems:'center', gap:3, color: overdue ? 'var(--danger)' : 'var(--text3)' }}>
            <Calendar size={10} />{task.dueDate}
          </span>
        )}
        {task.estimatedTime && (
          <span style={{ fontSize:11, color:'var(--text3)', display:'flex', alignItems:'center', gap:3 }}>
            <Clock size={10}/>{task.estimatedTime}m
          </span>
        )}
        <span className={`tag tag-${task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'amber' : 'green'}`}>
          {task.priority}
        </span>
        <ChevronDown size={13} style={{ color:'var(--text3)', transform: open ? 'rotate(180deg)' : 'none', transition:'transform 0.15s' }} />
      </div>

      {open && (
        <div style={{ borderTop:'1px solid var(--border)', padding:'12px 14px', background:'var(--surface2)' }}>
          {task.description && <p style={{ fontSize:13, color:'var(--text2)', marginBottom:10, lineHeight:1.6 }}>{task.description}</p>}
          
          {task.subtasks?.length > 0 && (
            <div style={{ marginBottom:10 }}>
              <p style={{ fontSize:12, fontWeight:600, color:'var(--text3)', marginBottom:6 }}>Subtasks ({task.subtasks.filter(s=>s.done).length}/{task.subtasks.length})</p>
              {task.subtasks.map((s, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 0', cursor:'pointer' }}
                  onClick={() => {
                    const updated = task.subtasks.map((sub, j) => j === i ? { ...sub, done: !sub.done } : sub);
                    onUpdate({ subtasks: updated });
                  }}>
                  <div className={`checkbox ${s.done ? 'checked' : ''}`} style={{ width:13, height:13 }}>
                    {s.done && <svg width="7" height="6" fill="none" viewBox="0 0 7 6"><path d="M1 3l1.8 1.8L6 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                  <span style={{ fontSize:12, textDecoration: s.done ? 'line-through' : 'none', color: s.done ? 'var(--text3)' : 'var(--text)' }}>{s.title}</span>
                  {s.estimatedMinutes && <span style={{ fontSize:11, color:'var(--text3)', marginLeft:'auto' }}>{s.estimatedMinutes}m</span>}
                </div>
              ))}
            </div>
          )}

          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {showApiKey && (
              <button className="btn btn-sm" onClick={onBreakdown} disabled={aiLoading}
                style={{ background:'var(--accent-light)', color:'var(--accent)', border:'none' }}>
                {aiLoading ? '…' : <><Zap size={11}/> AI Breakdown</>}
              </button>
            )}
            <button className="btn btn-sm btn-danger" onClick={onDelete}><Trash2 size={11}/> Delete</button>
          </div>
        </div>
      )}
    </div>
  );
}

function TaskModal({ onSave, onClose, projects }) {
  const [form, setForm] = useState({ title:'', description:'', priority:'medium', dueDate:'', estimatedTime:'', project:'' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:20 }}>New Task</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <input type="text" placeholder="Task title *" value={form.title} onChange={e => set('title', e.target.value)} autoFocus />
          <textarea placeholder="Description (optional)" value={form.description} onChange={e => set('description', e.target.value)} rows={3} style={{ resize:'vertical' }} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Priority</label>
              <select value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Due date</label>
              <input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Est. time (min)</label>
              <input type="number" placeholder="30" value={form.estimatedTime} onChange={e => set('estimatedTime', e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Project</label>
              <select value={form.project} onChange={e => set('project', e.target.value)}>
                <option value="">None</option>
                {projects.map(p => <option key={p.id} value={p.title}>{p.title}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => form.title && onSave(form)} disabled={!form.title}>Add Task</button>
        </div>
      </div>
    </div>
  );
}

function CheckSquareIcon() {
  return <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>;
}
