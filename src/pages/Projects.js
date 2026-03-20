import React, { useState } from 'react';
import { Plus, FolderOpen, Trash2, ChevronRight, Target } from 'lucide-react';
import { generateId, formatDate } from '../lib/storage';

const STATUS_COLORS = { active:'green', paused:'amber', completed:'blue', archived:'gray' };

export default function Projects({ data, updateData, showNotification }) {
  const [showAdd, setShowAdd] = useState(false);
  const [expanded, setExpanded] = useState({});

  const projects = data.projects || [];

  const addProject = (p) => {
    updateData({ projects: [...projects, { id:generateId(), createdAt:new Date().toISOString(), status:'active', ...p }] });
    setShowAdd(false);
    showNotification('Project created');
  };

  const deleteProject = (id) => {
    updateData({ projects: projects.filter(p => p.id !== id) });
    showNotification('Project deleted');
  };

  const updateProject = (id, updates) => {
    updateData({ projects: projects.map(p => p.id===id ? {...p,...updates} : p) });
  };

  const getProjectTasks = (title) => data.tasks.filter(t => t.project === title);

  return (
    <div style={{ padding:'32px 36px', maxWidth:860 }}>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:300, marginBottom:4 }}>Projects</h1>
          <p style={{ color:'var(--text2)', fontSize:13 }}>{projects.filter(p=>p.status==='active').length} active projects</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={15}/> New project</button>
      </div>

      {projects.length === 0 && (
        <div className="empty-state"><FolderOpen size={40}/><h3>No projects yet</h3><p style={{ color:'var(--text3)', fontSize:13 }}>Organise your work into projects</p></div>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {projects.map(project => {
          const tasks = getProjectTasks(project.title);
          const done = tasks.filter(t => t.completed).length;
          const progress = tasks.length ? Math.round((done/tasks.length)*100) : 0;
          const isOpen = expanded[project.id];

          return (
            <div key={project.id} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden' }}>
              <div style={{ padding:'16px 20px', cursor:'pointer', display:'flex', alignItems:'center', gap:12 }}
                onClick={() => setExpanded(e => ({...e, [project.id]: !e[project.id]}))}>
                <div style={{ width:36, height:36, borderRadius:9, background: project.color || 'var(--accent-light)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>
                  {project.emoji || '📁'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:15, marginBottom:2 }}>{project.title}</div>
                  {project.description && <div style={{ fontSize:12, color:'var(--text2)' }}>{project.description}</div>}
                  {tasks.length > 0 && (
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:6 }}>
                      <div className="progress-bar" style={{ flex:1, maxWidth:120 }}>
                        <div className="progress-fill" style={{ width:`${progress}%` }} />
                      </div>
                      <span style={{ fontSize:11, color:'var(--text3)' }}>{done}/{tasks.length} tasks</span>
                    </div>
                  )}
                </div>
                <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                  {project.dueDate && <span style={{ fontSize:11, color:'var(--text3)' }}>Due {project.dueDate}</span>}
                  <span className={`tag tag-${STATUS_COLORS[project.status]||'gray'}`}>{project.status}</span>
                  <select value={project.status} onChange={e => { e.stopPropagation(); updateProject(project.id, { status: e.target.value }); }}
                    onClick={e => e.stopPropagation()}
                    style={{ fontSize:11, padding:'2px 6px', width:'auto' }}>
                    {['active','paused','completed','archived'].map(s => <option key={s}>{s}</option>)}
                  </select>
                  <button className="btn-icon" onClick={e => { e.stopPropagation(); deleteProject(project.id); }}><Trash2 size={13}/></button>
                  <ChevronRight size={14} style={{ color:'var(--text3)', transform: isOpen ? 'rotate(90deg)' : 'none', transition:'transform 0.15s' }} />
                </div>
              </div>

              {isOpen && (
                <div style={{ borderTop:'1px solid var(--border)', background:'var(--surface2)', padding:'12px 20px' }}>
                  {/* Notes */}
                  <textarea placeholder="Project notes…" value={project.notes||''} onChange={e=>updateProject(project.id,{notes:e.target.value})}
                    rows={2} style={{ resize:'none', marginBottom:12, fontSize:13, background:'var(--surface)', border:'1px solid var(--border)' }} />
                  
                  {/* Tasks */}
                  <div style={{ fontSize:12, fontWeight:600, color:'var(--text3)', marginBottom:8 }}>
                    TASKS ({tasks.length})
                  </div>
                  {tasks.length === 0 ? (
                    <p style={{ fontSize:13, color:'var(--text3)' }}>No tasks linked. Assign a task to "{project.title}" in the Tasks page.</p>
                  ) : (
                    tasks.map(task => (
                      <div key={task.id} style={{ display:'flex', alignItems:'center', gap:8, padding:'5px 0', borderBottom:'1px solid var(--border)' }}>
                        <div style={{ width:10, height:10, borderRadius:3, background: task.completed ? 'var(--accent2)' : 'var(--border2)' }} />
                        <span style={{ fontSize:13, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--text3)' : 'var(--text)' }}>{task.title}</span>
                        <span className={`tag tag-${task.priority==='high'?'red':task.priority==='medium'?'amber':'green'}`} style={{ marginLeft:'auto' }}>{task.priority}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showAdd && <ProjectModal onSave={addProject} onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function ProjectModal({ onSave, onClose }) {
  const [form, setForm] = useState({ title:'', description:'', emoji:'', color:'', dueDate:'', status:'active' });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:20 }}>New Project</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ display:'grid', gridTemplateColumns:'48px 1fr', gap:8 }}>
            <input type="text" placeholder="📁" value={form.emoji} onChange={e=>set('emoji',e.target.value)} style={{ textAlign:'center', fontSize:18 }} maxLength={2} />
            <input type="text" placeholder="Project name *" value={form.title} onChange={e=>set('title',e.target.value)} autoFocus />
          </div>
          <textarea placeholder="Description" value={form.description} onChange={e=>set('description',e.target.value)} rows={2} style={{ resize:'none' }} />
          <div>
            <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Due date</label>
            <input type="date" value={form.dueDate} onChange={e=>set('dueDate',e.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={()=>form.title&&onSave(form)} disabled={!form.title}>Create</button>
        </div>
      </div>
    </div>
  );
}
