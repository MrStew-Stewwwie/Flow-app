import React, { useState } from 'react';
import { Link2, Plus, RefreshCw, CheckCircle2, ExternalLink, Trash2, AlertCircle } from 'lucide-react';
import { generateId, formatDate, getSubjectColor } from '../lib/storage';

export default function ToddleIntegration({ data, updateData, showNotification }) {
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const connected = data.settings.toddleConnected;
  const assignments = data.toddleAssignments || [];

  const connect = () => {
    // In production this would use Toddle's API/OAuth
    // For now, simulate connection and allow manual entry
    updateData({ settings: { ...data.settings, toddleConnected: true } });
    showNotification('Connected to Toddle! You can now add assignments manually or sync when available.');
  };

  const disconnect = () => {
    updateData({ settings: { ...data.settings, toddleConnected: false } });
  };

  const syncToddle = async () => {
    setLoading(true);
    // In production: fetch from Toddle API using data.settings.toddleUrl
    // Simulated sync
    await new Promise(r => setTimeout(r, 1500));
    showNotification('Synced! (Manual entry mode — add assignments below)');
    setLoading(false);
  };

  const addAssignment = (a) => {
    updateData({ toddleAssignments: [...assignments, { id:generateId(), submitted:false, createdAt:new Date().toISOString(), ...a }] });
    setShowAdd(false);
    showNotification('Assignment added');
  };

  const markDone = (id) => {
    updateData({ toddleAssignments: assignments.map(a => a.id===id ? {...a, submitted:!a.submitted, submittedAt:new Date().toISOString()} : a) });
  };

  const deleteAssignment = (id) => {
    updateData({ toddleAssignments: assignments.filter(a => a.id!==id) });
  };

  const pending = assignments.filter(a => !a.submitted);
  const completed = assignments.filter(a => a.submitted);
  const overdue = pending.filter(a => a.dueDate && a.dueDate < new Date().toISOString().split('T')[0]);

  return (
    <div style={{ padding:'32px 36px', maxWidth:820 }}>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:300, marginBottom:4 }}>Toddle</h1>
          <p style={{ color:'var(--text2)', fontSize:13 }}>{pending.length} pending · {overdue.length} overdue</p>
        </div>
        {connected && (
          <div style={{ display:'flex', gap:8 }}>
            <button className="btn btn-secondary" onClick={syncToddle} disabled={loading}>
              <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Sync
            </button>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={14}/> Add Assignment</button>
          </div>
        )}
      </div>

      {/* Connection card */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:20, marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:44, height:44, borderRadius:11, background:'var(--info-light)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Link2 size={20} color="var(--info)" />
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:600, fontSize:15, marginBottom:2 }}>toddleapp.com</div>
            <div style={{ fontSize:13, color:'var(--text2)' }}>
              {connected ? 'Connected — assignments visible to Flow AI' : 'Connect to track assignments and get them in your daily plan'}
            </div>
          </div>
          {connected ? (
            <div style={{ display:'flex', align:'center', gap:8 }}>
              <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:13, color:'var(--accent2)' }}>
                <CheckCircle2 size={14}/> Connected
              </span>
              <button className="btn btn-sm btn-secondary" onClick={disconnect}>Disconnect</button>
              <a href="https://toddleapp.com" target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary" style={{ textDecoration:'none' }}>
                <ExternalLink size={11}/> Open Toddle
              </a>
            </div>
          ) : (
            <button className="btn btn-primary" onClick={connect}><Link2 size={14}/> Connect</button>
          )}
        </div>

        {connected && (
          <div style={{ marginTop:14, padding:'12px 14px', background:'var(--info-light)', borderRadius:8, fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>
            <strong style={{ color:'var(--info)' }}>Note:</strong> Full API integration with Toddle requires setting up a backend proxy with Toddle credentials. 
            Currently using manual entry mode. When deploying to Vercel, you can add Toddle API credentials in environment variables and implement the sync endpoint.
            <a href="https://toddleapp.com" target="_blank" rel="noreferrer" style={{ color:'var(--info)', marginLeft:4 }}>Learn more →</a>
          </div>
        )}
      </div>

      {!connected ? (
        <div className="empty-state">
          <Link2 size={40}/>
          <h3>Not connected</h3>
          <p style={{ color:'var(--text3)', fontSize:13 }}>Connect Toddle to see your assignments here and include them in your AI-generated daily plan.</p>
        </div>
      ) : (
        <>
          {/* Overdue alert */}
          {overdue.length > 0 && (
            <div style={{ background:'var(--danger-light)', border:'1px solid var(--danger)', borderRadius:10, padding:'12px 16px', marginBottom:16, display:'flex', gap:10 }}>
              <AlertCircle size={16} color="var(--danger)" style={{ flexShrink:0, marginTop:1 }} />
              <div>
                <strong style={{ fontSize:13, color:'var(--danger)' }}>Overdue: {overdue.length} assignment{overdue.length>1?'s':''}</strong>
                <div style={{ fontSize:12, color:'var(--danger)', opacity:0.8 }}>{overdue.map(a=>a.title).join(', ')}</div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:10, marginBottom:20 }}>
            {[
              { label:'Pending', value:pending.length, color:'var(--accent)' },
              { label:'Overdue', value:overdue.length, color:'var(--danger)' },
              { label:'Submitted', value:completed.length, color:'var(--accent2)' },
            ].map(s => (
              <div key={s.label} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'14px 16px', textAlign:'center' }}>
                <div style={{ fontSize:26, fontFamily:'var(--font-display)', color:s.color }}>{s.value}</div>
                <div style={{ fontSize:12, color:'var(--text2)' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Pending assignments */}
          {pending.length > 0 && (
            <div style={{ marginBottom:20 }}>
              <h3 style={{ fontSize:14, fontWeight:600, marginBottom:10, color:'var(--text2)', textTransform:'uppercase', letterSpacing:'0.3px', fontSize:12 }}>PENDING</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {pending.map(a => <AssignmentCard key={a.id} assignment={a} onMark={()=>markDone(a.id)} onDelete={()=>deleteAssignment(a.id)} />)}
              </div>
            </div>
          )}

          {/* Completed */}
          {completed.length > 0 && (
            <div>
              <h3 style={{ fontSize:12, fontWeight:600, marginBottom:10, color:'var(--text2)', textTransform:'uppercase', letterSpacing:'0.3px' }}>SUBMITTED</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:6, opacity:0.7 }}>
                {completed.slice(0,5).map(a => <AssignmentCard key={a.id} assignment={a} onMark={()=>markDone(a.id)} onDelete={()=>deleteAssignment(a.id)} />)}
              </div>
            </div>
          )}
        </>
      )}

      {showAdd && <AssignmentModal onSave={addAssignment} onClose={()=>setShowAdd(false)} />}
    </div>
  );
}

function AssignmentCard({ assignment: a, onMark, onDelete }) {
  const overdue = !a.submitted && a.dueDate && a.dueDate < new Date().toISOString().split('T')[0];
  const color = getSubjectColor(a.subject);
  return (
    <div style={{ background:'var(--surface)', border:`1px solid ${overdue ? 'var(--danger)' : 'var(--border)'}`, borderRadius:10, padding:'12px 16px', display:'flex', gap:12, alignItems:'center' }}>
      <div className={`checkbox ${a.submitted ? 'checked' : ''}`} onClick={onMark}>
        {a.submitted && <svg width="9" height="7" fill="none" viewBox="0 0 9 7"><path d="M1 3.5l2.5 2.5L8 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:14, fontWeight:500, textDecoration: a.submitted ? 'line-through' : 'none', color: a.submitted ? 'var(--text3)' : 'var(--text)', marginBottom:4 }}>{a.title}</div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {a.subject && <span className={`tag tag-${color}`}>{a.subject}</span>}
          {a.type && <span className="tag tag-gray">{a.type}</span>}
          {a.dueDate && (
            <span style={{ fontSize:11, color: overdue ? 'var(--danger)' : 'var(--text3)', fontWeight: overdue ? 600 : 400 }}>
              {overdue ? '⚠ Overdue · ' : 'Due: '}{a.dueDate}
            </span>
          )}
        </div>
        {a.notes && <p style={{ fontSize:12, color:'var(--text3)', marginTop:4 }}>{a.notes}</p>}
      </div>
      <button className="btn-icon" onClick={onDelete}><Trash2 size={13}/></button>
    </div>
  );
}

function AssignmentModal({ onSave, onClose }) {
  const [form, setForm] = useState({ title:'', subject:'', type:'homework', dueDate:'', notes:'' });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:20 }}>Add Assignment</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <input type="text" placeholder="Assignment title *" value={form.title} onChange={e=>set('title',e.target.value)} autoFocus />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Subject</label>
              <input type="text" placeholder="e.g. Mathematics" value={form.subject} onChange={e=>set('subject',e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Type</label>
              <select value={form.type} onChange={e=>set('type',e.target.value)}>
                {['homework','project','quiz','test','essay','presentation','lab','other'].map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Due date</label>
              <input type="date" value={form.dueDate} onChange={e=>set('dueDate',e.target.value)} />
            </div>
          </div>
          <textarea placeholder="Notes (optional)" value={form.notes} onChange={e=>set('notes',e.target.value)} rows={2} style={{ resize:'none' }} />
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={()=>form.title&&onSave(form)} disabled={!form.title}>Add</button>
        </div>
      </div>
    </div>
  );
}


