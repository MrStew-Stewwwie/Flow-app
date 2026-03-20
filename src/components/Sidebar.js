import React, { useState } from 'react';
import { 
  LayoutDashboard, Calendar, CheckSquare, Repeat2, FileText, 
  FolderOpen, Settings, Link2, BookOpen, Sparkles, ChevronLeft,
  ChevronRight, Cloud, CloudOff, Zap
} from 'lucide-react';
import { getTodayKey, getGreeting } from '../lib/storage';

const NAV = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'today', icon: Calendar, label: "Today's Plan" },
  { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
  { id: 'habits', icon: Repeat2, label: 'Habits' },
  { id: 'projects', icon: FolderOpen, label: 'Projects' },
  { id: 'study', icon: BookOpen, label: 'Study Center' },
  { id: 'notes', icon: FileText, label: 'Notes' },
  { id: 'toddle', icon: Link2, label: 'Toddle' },
  { id: 'quiz', icon: Sparkles, label: 'AI Schedule Quiz' },
];

export default function Sidebar({ view, setView, data, saving, lastSaved }) {
  const [collapsed, setCollapsed] = useState(false);
  const todayKey = getTodayKey();
  const logs = data.habitLogs[todayKey] || {};
  const activeHabits = data.habits.filter(h => h.active).length;
  const doneHabits = Object.values(logs).filter(Boolean).length;
  const pendingTasks = data.tasks.filter(t => !t.completed).length;
  const toddleConnected = data.settings.toddleConnected;

  return (
    <aside style={{
      width: collapsed ? 56 : 220,
      flexShrink: 0,
      borderRight: '1px solid var(--border)',
      background: 'var(--surface)',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.2s ease',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: collapsed ? '16px 10px' : '20px 16px', display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid var(--border)' }}>
        {!collapsed && (
          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:20, fontWeight:400, letterSpacing:'-0.3px' }}>Flow</div>
            <div style={{ fontSize:11, color:'var(--text3)', marginTop:1 }}>{data.settings.name || 'Your workspace'}</div>
          </div>
        )}
        <button className="btn-icon" onClick={() => setCollapsed(!collapsed)} style={{ marginLeft: collapsed ? 0 : 'auto' }}>
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'8px 6px', overflowY:'auto' }}>
        {NAV.map(item => {
          const active = view === item.id;
          let badge = null;
          if (item.id === 'tasks' && pendingTasks > 0) badge = pendingTasks;
          if (item.id === 'toddle' && data.toddleAssignments?.filter(a=>!a.submitted).length > 0) badge = data.toddleAssignments.filter(a=>!a.submitted).length;
          
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              style={{
                display:'flex', alignItems:'center', gap:10,
                width:'100%', padding: collapsed ? '8px 10px' : '8px 10px',
                borderRadius: 7, border:'none', cursor:'pointer',
                background: active ? 'var(--surface2)' : 'transparent',
                color: active ? 'var(--text)' : 'var(--text2)',
                fontSize:13, fontWeight: active ? 500 : 400,
                fontFamily:'var(--font-body)',
                transition:'all 0.15s ease',
                position:'relative',
                justifyContent: collapsed ? 'center' : 'flex-start',
                marginBottom: 1,
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--surface2)'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              title={collapsed ? item.label : ''}
            >
              <item.icon size={16} strokeWidth={1.8} />
              {!collapsed && <span>{item.label}</span>}
              {badge && !collapsed && (
                <span style={{
                  marginLeft:'auto', background:'var(--danger)', color:'white',
                  fontSize:10, fontWeight:600, padding:'1px 5px', borderRadius:99, minWidth:16, textAlign:'center'
                }}>{badge}</span>
              )}
              {badge && collapsed && (
                <span style={{
                  position:'absolute', top:4, right:4, width:7, height:7,
                  background:'var(--danger)', borderRadius:'50%',
                }} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div style={{ padding: collapsed ? '12px 6px' : '12px 8px', borderTop:'1px solid var(--border)' }}>
        {/* Habit progress */}
        {!collapsed && activeHabits > 0 && (
          <div style={{ marginBottom:12, padding:'8px 10px', background:'var(--surface2)', borderRadius:7 }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text2)', marginBottom:5 }}>
              <span>Today's habits</span>
              <span style={{ fontWeight:600, color: doneHabits === activeHabits ? 'var(--accent2)' : 'var(--text2)' }}>{doneHabits}/{activeHabits}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width:`${activeHabits ? (doneHabits/activeHabits)*100 : 0}%`, background: doneHabits === activeHabits ? 'var(--accent2)' : 'var(--accent)' }} />
            </div>
          </div>
        )}

        {/* Toddle status */}
        {!collapsed && (
          <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color: toddleConnected ? 'var(--accent2)' : 'var(--text3)', marginBottom:8, padding:'0 2px' }}>
            {toddleConnected ? <><Zap size={11} /><span>Toddle connected</span></> : <><Link2 size={11} /><span>Toddle not connected</span></>}
          </div>
        )}

        {/* Save status */}
        {!collapsed && (
          <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'var(--text3)', padding:'0 2px' }}>
            {saving ? <><CloudOff size={11} /><span>Saving…</span></> : <><Cloud size={11} /><span>All changes saved</span></>}
          </div>
        )}

        {/* Settings */}
        <button
          onClick={() => setView('settings')}
          style={{
            display:'flex', alignItems:'center', gap:10, justifyContent: collapsed ? 'center' : 'flex-start',
            width:'100%', padding:'8px 10px', marginTop:6,
            borderRadius:7, border:'none', cursor:'pointer',
            background: view === 'settings' ? 'var(--surface2)' : 'transparent',
            color:'var(--text2)', fontSize:13, fontFamily:'var(--font-body)',
            transition:'all 0.15s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
          onMouseLeave={e => e.currentTarget.style.background = view === 'settings' ? 'var(--surface2)' : 'transparent'}
        >
          <Settings size={16} strokeWidth={1.8} />
          {!collapsed && 'Settings'}
        </button>
      </div>
    </aside>
  );
}
