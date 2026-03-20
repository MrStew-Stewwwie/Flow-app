import React, { useState } from 'react';
import { Zap, RefreshCw, CheckCircle2, Clock, BookOpen, Target, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { generateDailyPlan } from '../lib/ai';
import { getTodayKey, formatTime } from '../lib/storage';

const TYPE_COLORS = {
  work: 'amber', study: 'blue', habit: 'green',
  break: 'gray', personal: 'purple', exercise: 'green',
};

export default function TodayPlan({ data, updateData, showNotification }) {
  const [loading, setLoading] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [expanded, setExpanded] = useState({});
  const todayKey = getTodayKey();
  const plan = data.dailyPlans?.[todayKey];
  const today = new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' });

  const generate = async () => {
    if (!data.settings.apiKey) {
      showNotification('Add your API key in Settings first', 'error'); return;
    }
    setLoading(true);
    try {
      const result = await generateDailyPlan(
        data.settings.apiKey,
        data.quizProfile,
        data.tasks,
        data.habits,
        data.toddleAssignments || [],
        data.settings,
        customNote
      );
      updateData({ dailyPlans: { ...data.dailyPlans, [todayKey]: result } });
      showNotification("Today's plan generated!");
    } catch (e) {
      showNotification('Failed: ' + e.message, 'error');
    }
    setLoading(false);
  };

  const toggleExpand = (i) => setExpanded(e => ({ ...e, [i]: !e[i] }));

  return (
    <div style={{ padding:'32px 36px', maxWidth:800 }}>
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:13, color:'var(--text3)', marginBottom:4 }}>{today}</div>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:16 }}>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:30, fontWeight:300 }}>
            {plan ? <>Today: <em>{plan.theme}</em></> : "Today's Plan"}
          </h1>
          <button className="btn btn-accent" onClick={generate} disabled={loading} style={{ flexShrink:0 }}>
            {loading ? (
              <><span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" /> Generating…</>
            ) : (
              <><Zap size={14} /> {plan ? 'Regenerate' : 'Generate with AI'}</>
            )}
          </button>
        </div>
      </div>

      {/* Custom note input */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'14px 16px', marginBottom:20 }}>
        <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:6, fontWeight:500 }}>
          Any notes for today's plan? (optional)
        </label>
        <input
          type="text"
          placeholder="e.g. 'I have a 3pm call, want to focus on math today, feeling tired'"
          value={customNote}
          onChange={e => setCustomNote(e.target.value)}
        />
      </div>

      {!plan && !loading && (
        <div className="empty-state">
          <Zap size={40} />
          <h3>No plan yet</h3>
          <p style={{ color:'var(--text3)', fontSize:13 }}>
            {data.settings.apiKey ? 'Click "Generate with AI" to create your personalised daily plan.' : 'Add your API key in Settings, then generate your plan.'}
          </p>
        </div>
      )}

      {plan && (
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          {/* Greeting & priorities */}
          <div style={{ background:'linear-gradient(135deg, var(--accent-light), var(--purple-light))', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
            <p style={{ fontSize:14, color:'var(--text)', lineHeight:1.7, marginBottom:14 }}>{plan.greeting}</p>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {plan.topPriorities?.map((p, i) => (
                <span key={i} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:6, padding:'4px 10px', fontSize:12, fontWeight:500 }}>
                  {i+1}. {p}
                </span>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden' }}>
            <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
              <h3 style={{ fontSize:15, fontWeight:600, display:'flex', alignItems:'center', gap:8 }}>
                <Clock size={15} /> Hourly Schedule
              </h3>
            </div>
            <div>
              {(plan.schedule || []).map((item, i) => (
                <div key={i} style={{ borderBottom:'1px solid var(--border)', cursor:'pointer' }}
                  onClick={() => toggleExpand(i)}>
                  <div style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 20px' }}>
                    <div style={{ width:48, flexShrink:0 }}>
                      <span style={{ fontSize:12, fontWeight:600, color:'var(--text3)', fontFamily:'var(--font-body)' }}>{item.time}</span>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500 }}>{item.title}</div>
                      {item.endTime && <span style={{ fontSize:11, color:'var(--text3)' }}>{item.time} – {item.endTime}</span>}
                    </div>
                    <span className={`tag tag-${TYPE_COLORS[item.type] || 'gray'}`}>{item.type}</span>
                    <span style={{ color:'var(--text3)' }}>{expanded[i] ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}</span>
                  </div>
                  {expanded[i] && item.description && (
                    <div style={{ padding:'0 20px 14px 82px', fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>
                      {item.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Study plan */}
          {plan.studyPlan?.subjects?.length > 0 && (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden' }}>
              <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
                <h3 style={{ fontSize:15, fontWeight:600, display:'flex', alignItems:'center', gap:8 }}>
                  <BookOpen size={15} /> Study Plan — {plan.studyPlan.totalStudyTime} min total
                </h3>
              </div>
              <div style={{ padding:'8px 0' }}>
                {plan.studyPlan.subjects.map((s, i) => (
                  <div key={i} style={{ padding:'12px 20px', borderBottom:'1px solid var(--border)' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                      <span style={{ fontWeight:600, fontSize:14 }}>{s.subject}</span>
                      <span style={{ fontSize:12, color:'var(--text2)' }}>{s.duration} min · {s.method}</span>
                    </div>
                    {s.topics?.length > 0 && (
                      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                        {s.topics.map((t, j) => <span key={j} className="tag tag-blue">{t}</span>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI tip + habit reminders */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            {plan.aiTip && (
              <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:16 }}>
                <div style={{ fontSize:12, fontWeight:600, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8, display:'flex', alignItems:'center', gap:5 }}>
                  <Lightbulb size={11} /> AI Insight
                </div>
                <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>{plan.aiTip}</p>
              </div>
            )}
            {plan.habitReminders?.length > 0 && (
              <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:16 }}>
                <div style={{ fontSize:12, fontWeight:600, color:'var(--accent2)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8, display:'flex', alignItems:'center', gap:5 }}>
                  <Target size={11} /> Habit Reminders
                </div>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:5 }}>
                  {plan.habitReminders.map((r, i) => (
                    <li key={i} style={{ fontSize:13, color:'var(--text2)', display:'flex', gap:6 }}>
                      <CheckCircle2 size={13} color="var(--accent2)" style={{ flexShrink:0, marginTop:2 }} /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
