import React, { useState } from 'react';
import { Plus, Flame, Zap, Trash2, TrendingUp, Award } from 'lucide-react';
import { generateId, getTodayKey } from '../lib/storage';
import { analyzeHabits } from '../lib/ai';

const CATEGORIES = ['Health','Learning','Mindfulness','Fitness','Work','Social','Creative','Other'];
const COLORS = { Health:'green', Learning:'blue', Mindfulness:'purple', Fitness:'amber', Work:'red', Social:'blue', Creative:'purple', Other:'gray' };
const DAYS = ['M','T','W','T','F','S','S'];

export default function Habits({ data, updateData, showNotification, logHabit }) {
  const [showAdd, setShowAdd] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const todayKey = getTodayKey();

  const habits = data.habits;
  const active = habits.filter(h => h.active);
  const logs = data.habitLogs[todayKey] || {};

  const getStreak = (habit) => {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const key = new Date(d.getTime() - i * 86400000).toISOString().split('T')[0];
      if (data.habitLogs[key]?.[habit.id]) streak++;
      else if (i > 0) break;
    }
    return streak;
  };

  const getLast7 = (habit) => {
    return Array.from({length:7}, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().split('T')[0];
      return !!data.habitLogs[key]?.[habit.id];
    });
  };

  const getCompletionRate = (habit) => {
    const days = getLast7(habit);
    return Math.round((days.filter(Boolean).length / 7) * 100);
  };

  const addHabit = (habit) => {
    updateData({ habits: [...data.habits, { id:generateId(), active:true, createdAt:new Date().toISOString(), ...habit }] });
    setShowAdd(false);
    showNotification('Habit added!');
  };

  const deleteHabit = (id) => updateData({ habits: data.habits.filter(h => h.id !== id) });
  const toggleHabit = (id) => updateData({ habits: data.habits.map(h => h.id === id ? { ...h, active: !h.active } : h) });

  const analyze = async () => {
    if (!data.settings.apiKey) { showNotification('Add API key in Settings', 'error'); return; }
    setAiLoading(true);
    try {
      const result = await analyzeHabits(data.settings.apiKey, active, data.habitLogs);
      setAiInsights(result);
    } catch(e) { showNotification('AI failed: ' + e.message, 'error'); }
    setAiLoading(false);
  };

  const doneToday = active.filter(h => logs[h.id]).length;

  return (
    <div style={{ padding:'32px 36px', maxWidth:900 }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:300, marginBottom:4 }}>Habits</h1>
          <p style={{ color:'var(--text2)', fontSize:13 }}>{doneToday}/{active.length} done today</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn btn-secondary" onClick={analyze} disabled={aiLoading}>
            {aiLoading ? '…' : <><Zap size={14}/> AI Insights</>}
          </button>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={15}/> Add habit
          </button>
        </div>
      </div>

      {/* Today progress */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'16px 20px', marginBottom:20 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
          <span style={{ fontSize:13, fontWeight:500 }}>Today's progress</span>
          <span style={{ fontSize:13, color: doneToday === active.length && active.length > 0 ? 'var(--accent2)' : 'var(--text2)', fontWeight:600 }}>
            {doneToday}/{active.length}
          </span>
        </div>
        <div className="progress-bar" style={{ height:6 }}>
          <div className="progress-fill" style={{ width:`${active.length ? (doneToday/active.length)*100:0}%`, background: doneToday === active.length ? 'var(--accent2)' : 'var(--accent)' }} />
        </div>
        {doneToday === active.length && active.length > 0 && (
          <p style={{ fontSize:12, color:'var(--accent2)', marginTop:6, display:'flex', alignItems:'center', gap:4 }}>
            <Award size={12}/> All habits done for today! 🎉
          </p>
        )}
      </div>

      {/* AI Insights */}
      {aiInsights && (
        <div style={{ background:'linear-gradient(135deg, var(--accent-light), var(--purple-light))', border:'1px solid var(--border)', borderRadius:12, padding:18, marginBottom:20 }}>
          <div style={{ fontSize:12, fontWeight:600, color:'var(--accent)', marginBottom:10, display:'flex', alignItems:'center', gap:5 }}>
            <TrendingUp size={12}/> AI HABIT ANALYSIS
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:12 }}>
            {aiInsights.insights?.map((ins, i) => (
              <p key={i} style={{ fontSize:13, color:'var(--text)', lineHeight:1.5 }}>• {ins}</p>
            ))}
          </div>
          {aiInsights.suggestion && (
            <div style={{ background:'var(--surface)', borderRadius:8, padding:'10px 14px', fontSize:13, color:'var(--text2)' }}>
              💡 {aiInsights.suggestion}
            </div>
          )}
        </div>
      )}

      {/* Habits grid */}
      {active.length === 0 && (
        <div className="empty-state">
          <Flame size={40}/>
          <h3>No habits yet</h3>
          <p style={{ color:'var(--text3)', fontSize:13 }}>Start building positive routines</p>
        </div>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {habits.map(habit => {
          const done = !!logs[habit.id];
          const streak = getStreak(habit);
          const last7 = getLast7(habit);
          const rate = getCompletionRate(habit);
          const color = COLORS[habit.category] || 'gray';

          return (
            <div key={habit.id} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'14px 18px', opacity: habit.active ? 1 : 0.5 }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                {/* Checkbox */}
                <div className={`checkbox ${done ? 'checked' : ''}`}
                  style={{ width:20, height:20 }}
                  onClick={() => habit.active && logHabit(habit.id, !done)}>
                  {done && <svg width="10" height="8" fill="none" viewBox="0 0 10 8"><path d="M1 4l3 3L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>

                {/* Main info */}
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:2 }}>
                    <span style={{ fontSize:14, fontWeight:500, textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--text3)' : 'var(--text)' }}>
                      {habit.emoji && `${habit.emoji} `}{habit.title}
                    </span>
                    <span className={`tag tag-${color}`}>{habit.category}</span>
                    {habit.frequency && <span className="tag tag-gray">{habit.frequency}</span>}
                  </div>
                  {habit.description && <p style={{ fontSize:12, color:'var(--text3)' }}>{habit.description}</p>}
                </div>

                {/* Last 7 days */}
                <div style={{ display:'flex', gap:3, alignItems:'center' }}>
                  {last7.map((done, i) => (
                    <div key={i} style={{ width:8, height:8, borderRadius:2, background: done ? 'var(--accent2)' : 'var(--surface3)' }} />
                  ))}
                </div>

                {/* Streak */}
                {streak > 0 && (
                  <div style={{ display:'flex', alignItems:'center', gap:3, fontSize:13, color:'var(--accent)', fontWeight:600, minWidth:32 }}>
                    <Flame size={13}/>{streak}
                  </div>
                )}

                {/* Rate */}
                <div style={{ fontSize:12, color:'var(--text3)', minWidth:34, textAlign:'right' }}>{rate}%</div>

                {/* Actions */}
                <div style={{ display:'flex', gap:4 }}>
                  <button className="btn-icon btn-sm" onClick={() => toggleHabit(habit.id)}
                    title={habit.active ? 'Pause' : 'Resume'}
                    style={{ fontSize:11 }}>{habit.active ? '⏸' : '▶'}</button>
                  <button className="btn-icon" onClick={() => deleteHabit(habit.id)}><Trash2 size={13}/></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && <HabitModal onSave={addHabit} onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function HabitModal({ onSave, onClose }) {
  const [form, setForm] = useState({ title:'', description:'', category:'Health', frequency:'daily', emoji:'', targetTime:'' });
  const set = (k,v) => setForm(f => ({...f,[k]:v}));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:20 }}>New Habit</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ display:'grid', gridTemplateColumns:'48px 1fr', gap:8 }}>
            <input type="text" placeholder="🔥" value={form.emoji} onChange={e=>set('emoji',e.target.value)} style={{ textAlign:'center', fontSize:18 }} maxLength={2} />
            <input type="text" placeholder="Habit title *" value={form.title} onChange={e=>set('title',e.target.value)} autoFocus />
          </div>
          <textarea placeholder="Description (optional)" value={form.description} onChange={e=>set('description',e.target.value)} rows={2} style={{ resize:'none' }} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Category</label>
              <select value={form.category} onChange={e=>set('category',e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Frequency</label>
              <select value={form.frequency} onChange={e=>set('frequency',e.target.value)}>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekends">Weekends</option>
                <option value="3x/week">3x per week</option>
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:4 }}>Target time (optional)</label>
            <input type="time" value={form.targetTime} onChange={e=>set('targetTime',e.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => form.title && onSave(form)} disabled={!form.title}>Add Habit</button>
        </div>
      </div>
    </div>
  );
}
