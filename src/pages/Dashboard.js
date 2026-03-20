import React, { useState } from 'react';
import { CheckSquare, Repeat2, BookOpen, Zap, ArrowRight, TrendingUp, Clock, Target, Flame } from 'lucide-react';
import { getTodayKey, getGreeting, getDayOfWeek, formatTime } from '../lib/storage';

export default function Dashboard({ data, setView, logHabit, completeTask }) {
  const todayKey = getTodayKey();
  const logs = data.habitLogs[todayKey] || {};
  const activeHabits = data.habits.filter(h => h.active);
  const doneHabits = activeHabits.filter(h => logs[h.id]).length;
  const pendingTasks = data.tasks.filter(t => !t.completed).slice(0, 5);
  const completedToday = data.tasks.filter(t => t.completed && t.completedAt?.startsWith(todayKey)).length;
  const plan = data.dailyPlans[todayKey];
  const toddleDue = data.toddleAssignments.filter(a => !a.submitted).slice(0, 3);
  
  // Streak calculation
  const getStreak = (habit) => {
    let streak = 0;
    const d = new Date();
    while (true) {
      const key = d.toISOString().split('T')[0];
      if (data.habitLogs[key]?.[habit.id]) { streak++; d.setDate(d.getDate()-1); }
      else break;
    }
    return streak;
  };

  const today = new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' });

  return (
    <div style={{ padding:'32px 36px', maxWidth:1100 }}>
      {/* Header */}
      <div style={{ marginBottom:32 }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:13, color:'var(--text3)', marginBottom:4 }}>
          {today}
        </div>
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:32, fontWeight:300, letterSpacing:'-0.5px', marginBottom:6 }}>
          {getGreeting()}{data.settings.name ? `, ${data.settings.name}` : ''}.
        </h1>
        {plan && (
          <p style={{ color:'var(--text2)', fontSize:15, lineHeight:1.6, maxWidth:540 }}>
            {plan.greeting || `Today's theme: ${plan.theme}`}
          </p>
        )}
        {!plan && (
          <p style={{ color:'var(--text2)', fontSize:14 }}>
            Generate today's plan with the{' '}
            <button onClick={() => setView('today')} style={{ background:'none', border:'none', color:'var(--accent)', cursor:'pointer', fontSize:14, fontWeight:500 }}>AI planner →</button>
          </p>
        )}
      </div>

      {/* Quick stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:12, marginBottom:28 }}>
        {[
          { label:'Tasks done today', value:completedToday, icon:CheckSquare, color:'var(--accent2)', bg:'var(--accent2-light)' },
          { label:'Habits completed', value:`${doneHabits}/${activeHabits.length}`, icon:Repeat2, color:'var(--accent)', bg:'var(--accent-light)' },
          { label:'Pending tasks', value:data.tasks.filter(t=>!t.completed).length, icon:Target, color:'var(--info)', bg:'var(--info-light)' },
          { label:'Toddle due', value:toddleDue.length, icon:Flame, color:'var(--danger)', bg:'var(--danger-light)' },
        ].map(stat => (
          <div key={stat.label} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'16px 18px' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
              <span style={{ fontSize:12, color:'var(--text2)' }}>{stat.label}</span>
              <div style={{ width:28, height:28, borderRadius:8, background:stat.bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <stat.icon size={14} color={stat.color} />
              </div>
            </div>
            <div style={{ fontSize:24, fontFamily:'var(--font-display)', fontWeight:400 }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>
        {/* Left column */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Today's plan preview */}
          {plan ? (
            <Section title="Today's Schedule" action={{ label:'Full plan', fn:() => setView('today') }}>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {(plan.schedule || []).slice(0, 6).map((item, i) => (
                  <div key={i} style={{ display:'flex', gap:12, alignItems:'flex-start', padding:'8px 0', borderBottom:'1px solid var(--border)', cursor:'pointer' }}
                    onClick={() => setView('today')}>
                    <span style={{ fontSize:12, color:'var(--text3)', width:42, flexShrink:0, fontFamily:'var(--font-body)', marginTop:1 }}>{item.time}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500 }}>{item.title}</div>
                      {item.description && <div style={{ fontSize:12, color:'var(--text2)', marginTop:1 }}>{item.description}</div>}
                    </div>
                    <span className={`tag tag-${item.type === 'study' ? 'blue' : item.type === 'break' ? 'green' : item.type === 'exercise' ? 'amber' : 'gray'}`} style={{ flexShrink:0 }}>
                      {item.type}
                    </span>
                  </div>
                ))}
                {plan.schedule?.length > 6 && (
                  <button onClick={() => setView('today')} style={{ background:'none', border:'none', color:'var(--text3)', fontSize:12, cursor:'pointer', textAlign:'left', padding:'4px 0', display:'flex', alignItems:'center', gap:4 }}>
                    +{plan.schedule.length - 6} more <ArrowRight size={11} />
                  </button>
                )}
              </div>
            </Section>
          ) : (
            <div style={{ background:'linear-gradient(135deg, var(--accent-light), var(--purple-light))', border:'1px solid var(--border)', borderRadius:12, padding:24 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
                <Zap size={18} color="var(--accent)" />
                <h3 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:17 }}>Generate today's AI plan</h3>
              </div>
              <p style={{ fontSize:13, color:'var(--text2)', marginBottom:16, lineHeight:1.6 }}>
                Let AI analyse your tasks, habits, and assignments to create a precise hourly schedule for today.
              </p>
              <button className="btn btn-accent" onClick={() => setView('today')}>
                <Zap size={14} /> Generate plan
              </button>
            </div>
          )}

          {/* Tasks */}
          <Section title="Upcoming tasks" action={{ label:'All tasks', fn:() => setView('tasks') }}>
            {pendingTasks.length === 0 ? (
              <div style={{ textAlign:'center', padding:'20px 0', color:'var(--text3)', fontSize:13 }}>No pending tasks 🎉</div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:1 }}>
                {pendingTasks.map(task => (
                  <TaskRow key={task.id} task={task} onComplete={() => completeTask(task.id)} />
                ))}
              </div>
            )}
          </Section>
        </div>

        {/* Right column */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Habits today */}
          <Section title="Today's habits" action={{ label:'All habits', fn:() => setView('habits') }}>
            {activeHabits.length === 0 ? (
              <div style={{ textAlign:'center', padding:'16px 0', color:'var(--text3)', fontSize:13 }}>Add habits →</div>
            ) : (
              <>
                <div style={{ marginBottom:10 }}>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width:`${activeHabits.length ? (doneHabits/activeHabits.length)*100 : 0}%`, background: doneHabits === activeHabits.length ? 'var(--accent2)' : 'var(--accent)' }} />
                  </div>
                  <div style={{ fontSize:11, color:'var(--text3)', marginTop:4 }}>{doneHabits} of {activeHabits.length} done</div>
                </div>
                {activeHabits.slice(0, 6).map(habit => {
                  const done = !!logs[habit.id];
                  const streak = getStreak(habit);
                  return (
                    <div key={habit.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'7px 0', borderBottom:'1px solid var(--border)', cursor:'pointer' }}
                      onClick={() => logHabit(habit.id, !done)}>
                      <div className={`checkbox ${done ? 'checked' : ''}`}>
                        {done && <svg width="9" height="7" fill="none" viewBox="0 0 9 7"><path d="M1 3.5l2.5 2.5L8 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                      </div>
                      <span style={{ flex:1, fontSize:13, textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--text3)' : 'var(--text)' }}>{habit.title}</span>
                      {streak > 1 && (
                        <span style={{ fontSize:11, color:'var(--accent)', display:'flex', alignItems:'center', gap:2 }}>
                          <Flame size={10} /> {streak}
                        </span>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </Section>

          {/* Toddle assignments */}
          {(toddleDue.length > 0 || data.settings.toddleConnected) && (
            <Section title="Toddle assignments" action={{ label:'View all', fn:() => setView('toddle') }}>
              {toddleDue.length === 0 ? (
                <div style={{ textAlign:'center', padding:'16px 0', color:'var(--text3)', fontSize:13 }}>All caught up!</div>
              ) : (
                toddleDue.map(a => (
                  <div key={a.id} style={{ padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                    <div style={{ fontSize:13, fontWeight:500 }}>{a.title}</div>
                    <div style={{ display:'flex', gap:8, marginTop:4 }}>
                      <span className={`tag tag-blue`}>{a.subject}</span>
                      <span style={{ fontSize:11, color: new Date(a.dueDate) < new Date() ? 'var(--danger)' : 'var(--text3)' }}>
                        Due {a.dueDate}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </Section>
          )}

          {/* AI tip */}
          {plan?.aiTip && (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:16 }}>
              <div style={{ fontSize:11, fontWeight:600, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8, display:'flex', alignItems:'center', gap:5 }}>
                <Zap size={11} /> AI tip for today
              </div>
              <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>{plan.aiTip}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children, action }) {
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'18px 20px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
        <h3 style={{ fontSize:14, fontWeight:600 }}>{title}</h3>
        {action && (
          <button onClick={action.fn} style={{ background:'none', border:'none', color:'var(--text3)', fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', gap:3 }}>
            {action.label} <ArrowRight size={11} />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function TaskRow({ task, onComplete }) {
  const overdue = task.dueDate && new Date(task.dueDate) < new Date();
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, padding:'7px 0', borderBottom:'1px solid var(--border)', cursor:'pointer' }}
      onClick={onComplete}>
      <div className="checkbox">
        <svg width="9" height="7" fill="none" viewBox="0 0 9 7" style={{ opacity:0 }}><path d="M1 3.5l2.5 2.5L8 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      <span style={{ flex:1, fontSize:13 }}>{task.title}</span>
      {task.dueDate && <span style={{ fontSize:11, color: overdue ? 'var(--danger)' : 'var(--text3)' }}>{task.dueDate}</span>}
      <span className={`tag tag-${task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'amber' : 'green'}`}>
        {task.priority}
      </span>
    </div>
  );
}
