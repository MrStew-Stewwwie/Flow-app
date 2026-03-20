import React, { useState } from 'react';
import { BookOpen, Plus, Zap, Clock, Target, Trash2, Play, Pause, RotateCcw } from 'lucide-react';
import { generateId, getSubjectColor } from '../lib/storage';
import { generateStudyPlan } from '../lib/ai';

export default function StudyCenter({ data, updateData, showNotification }) {
  const [studyPlan, setStudyPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroTime, setPomodoroTime] = useState(null);
  const [pomodoroMode, setPomodoroMode] = useState('work');
  const [pomodoroInterval, setPomodoroInterval] = useState(null);

  const subjects = data.notes?.filter(n => n.tags?.includes('subject')) || [];
  const toddleSubjects = [...new Set((data.toddleAssignments||[]).map(a=>a.subject).filter(Boolean))];
  const allSubjects = [...new Set([...toddleSubjects])];

  const workMin = data.settings.pomodoroWork || 25;
  const breakMin = data.settings.pomodoroBreak || 5;

  const startPomodoro = (subject) => {
    const secs = (pomodoroMode === 'work' ? workMin : breakMin) * 60;
    setPomodoroTime(pomodoroTime || secs);
    setPomodoroActive(true);
    const interval = setInterval(() => {
      setPomodoroTime(t => {
        if (t <= 1) {
          clearInterval(interval);
          setPomodoroActive(false);
          showNotification(pomodoroMode === 'work' ? 'Work session done! Take a break.' : 'Break over! Back to work.');
          setPomodoroMode(m => m === 'work' ? 'break' : 'work');
          return null;
        }
        return t - 1;
      });
    }, 1000);
    setPomodoroInterval(interval);
  };

  const pausePomodoro = () => {
    clearInterval(pomodoroInterval);
    setPomodoroActive(false);
  };

  const resetPomodoro = () => {
    clearInterval(pomodoroInterval);
    setPomodoroActive(false);
    setPomodoroTime(null);
    setPomodoroMode('work');
  };

  const formatPomodoroTime = (s) => {
    if (!s) s = workMin * 60;
    return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  };

  const generatePlan = async () => {
    if (!data.settings.apiKey) { showNotification('Add API key in Settings', 'error'); return; }
    if (allSubjects.length === 0) { showNotification('Add Toddle assignments with subjects first', 'error'); return; }
    setLoading(true);
    try {
      const examDates = (data.toddleAssignments||[]).filter(a=>!a.submitted).map(a=>({ subject:a.subject, date:a.dueDate, type:a.type }));
      const result = await generateStudyPlan(data.settings.apiKey, allSubjects, 4, examDates);
      setStudyPlan(result);
    } catch(e) { showNotification('AI failed: ' + e.message, 'error'); }
    setLoading(false);
  };

  const pending = (data.toddleAssignments||[]).filter(a=>!a.submitted);

  return (
    <div style={{ padding:'32px 36px', maxWidth:880 }}>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:300, marginBottom:4 }}>Study Center</h1>
          <p style={{ color:'var(--text2)', fontSize:13 }}>{pending.length} assignments pending · {allSubjects.length} subjects</p>
        </div>
        <button className="btn btn-accent" onClick={generatePlan} disabled={loading}>
          {loading ? <><span className="loading-dot"/><span className="loading-dot"/><span className="loading-dot"/> Generating…</> : <><Zap size={14}/> AI Study Plan</>}
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:20 }}>
        {/* Main content */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Pomodoro timer */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
            <h3 style={{ fontSize:14, fontWeight:600, marginBottom:16, display:'flex', alignItems:'center', gap:6 }}>
              <Clock size={14}/> Pomodoro Timer
            </h3>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-display)', fontSize:56, fontWeight:300, letterSpacing:'-2px', marginBottom:8,
                color: pomodoroMode === 'break' ? 'var(--accent2)' : 'var(--text)' }}>
                {formatPomodoroTime(pomodoroTime)}
              </div>
              <div style={{ fontSize:13, color:'var(--text2)', marginBottom:16 }}>
                {pomodoroMode === 'work' ? `Focus session · ${workMin} min` : `Break · ${breakMin} min`}
              </div>
              <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
                <button className="btn btn-secondary" onClick={resetPomodoro}><RotateCcw size={13}/></button>
                {pomodoroActive ? (
                  <button className="btn btn-primary" onClick={pausePomodoro}><Pause size={13}/> Pause</button>
                ) : (
                  <button className="btn btn-accent" onClick={() => startPomodoro()}>
                    <Play size={13}/> {pomodoroTime ? 'Resume' : 'Start'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* AI Study plan */}
          {studyPlan ? (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden' }}>
              <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
                <h3 style={{ fontSize:15, fontWeight:600 }}>Today's Study Plan</h3>
              </div>
              <div>
                {studyPlan.plan?.map((s, i) => (
                  <div key={i} style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                      <span style={{ fontWeight:600, fontSize:14 }}>{s.subject}</span>
                      <div style={{ display:'flex', gap:8 }}>
                        <span style={{ fontSize:12, color:'var(--text2)' }}>{s.duration} min</span>
                        <span className={`tag tag-${getSubjectColor(s.subject)}`}>{s.technique}</span>
                      </div>
                    </div>
                    <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:3, marginBottom:6 }}>
                      {s.goals?.map((g, j) => (
                        <li key={j} style={{ fontSize:12, color:'var(--text2)', display:'flex', gap:5 }}>
                          <Target size={10} style={{ flexShrink:0, marginTop:2, color:'var(--accent)' }}/>{g}
                        </li>
                      ))}
                    </ul>
                    {s.resources && <p style={{ fontSize:12, color:'var(--text3)' }}>Resources: {s.resources}</p>}
                  </div>
                ))}
                {studyPlan.tips?.length > 0 && (
                  <div style={{ padding:'12px 20px', background:'var(--accent-light)' }}>
                    {studyPlan.tips.map((tip, i) => (
                      <p key={i} style={{ fontSize:13, color:'var(--text)', marginBottom: i<studyPlan.tips.length-1?6:0 }}>💡 {tip}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:12, padding:24, textAlign:'center' }}>
              <BookOpen size={32} style={{ margin:'0 auto 12px', display:'block', color:'var(--text3)' }} />
              <p style={{ fontSize:13, color:'var(--text2)', marginBottom:16 }}>Generate an AI-powered study plan based on your Toddle assignments</p>
              <button className="btn btn-accent" onClick={generatePlan} disabled={loading || !data.settings.apiKey}>
                <Zap size={13}/> Generate Study Plan
              </button>
            </div>
          )}
        </div>

        {/* Right: pending assignments */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:16 }}>
            <h3 style={{ fontSize:14, fontWeight:600, marginBottom:12 }}>Pending Assignments</h3>
            {pending.length === 0 ? (
              <p style={{ fontSize:13, color:'var(--text3)', textAlign:'center', padding:'16px 0' }}>All done! 🎉</p>
            ) : (
              pending.map(a => {
                const overdue = a.dueDate && a.dueDate < new Date().toISOString().split('T')[0];
                return (
                  <div key={a.id} style={{ padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                    <div style={{ fontSize:13, fontWeight:500 }}>{a.title}</div>
                    <div style={{ display:'flex', gap:6, marginTop:3 }}>
                      <span className={`tag tag-${getSubjectColor(a.subject)}`}>{a.subject}</span>
                      <span style={{ fontSize:11, color: overdue ? 'var(--danger)' : 'var(--text3)' }}>
                        {overdue ? '⚠ ' : ''}{a.dueDate}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Subject list */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:16 }}>
            <h3 style={{ fontSize:14, fontWeight:600, marginBottom:10 }}>Your Subjects</h3>
            {allSubjects.length === 0 ? (
              <p style={{ fontSize:12, color:'var(--text3)' }}>Add Toddle assignments with subjects to see them here</p>
            ) : (
              allSubjects.map(s => (
                <div key={s} style={{ display:'flex', alignItems:'center', gap:8, padding:'5px 0' }}>
                  <span className={`tag tag-${getSubjectColor(s)}`}>{s}</span>
                  <span style={{ fontSize:12, color:'var(--text3)' }}>
                    {pending.filter(a=>a.subject===s).length} pending
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
