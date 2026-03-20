import React, { useState } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { runScheduleQuiz } from '../lib/ai';

const QUESTIONS = [
  {
    id: 'wakeStyle',
    question: 'How do you feel when you first wake up?',
    options: [
      { value: 'energetic', label: '⚡ Ready to go immediately', desc: 'Hit the ground running' },
      { value: 'slow-starter', label: '☕ Need time to warm up', desc: 'Coffee first, then work' },
      { value: 'depends', label: '🌤 It depends on the day', desc: 'Variable energy' },
    ]
  },
  {
    id: 'energyPeak',
    question: 'When are you most productive and focused?',
    options: [
      { value: 'early-morning', label: '🌅 Early morning (5–8am)', desc: 'Peak before the world wakes up' },
      { value: 'morning', label: '🌞 Morning (8am–12pm)', desc: 'Classic productive hours' },
      { value: 'afternoon', label: '🌤 Afternoon (12–5pm)', desc: 'Warmed up by lunch' },
      { value: 'evening', label: '🌙 Evening or night', desc: 'Night owl energy' },
    ]
  },
  {
    id: 'focusStyle',
    question: 'How do you prefer to work?',
    options: [
      { value: 'deep-work', label: '🔭 Long uninterrupted blocks', desc: '2–4 hours of deep focus' },
      { value: 'pomodoro', label: '⏱ Short sprints with breaks', desc: '25 min on, 5 min off' },
      { value: 'time-blocking', label: '📅 Scheduled time blocks', desc: 'Calendar-driven structure' },
      { value: 'free-flow', label: '🌊 Go with the flow', desc: 'Work when inspired' },
    ]
  },
  {
    id: 'studyMethod',
    question: 'How do you learn best?',
    options: [
      { value: 'active-recall', label: '🃏 Flashcards & testing myself', desc: 'Active recall techniques' },
      { value: 'spaced-repetition', label: '📆 Reviewing over time', desc: 'Spaced repetition' },
      { value: 'reading', label: '📖 Reading & highlighting', desc: 'Traditional study' },
      { value: 'practice', label: '✏️ Practice problems', desc: 'Learning by doing' },
    ]
  },
  {
    id: 'breakStyle',
    question: 'How do you prefer to take breaks?',
    options: [
      { value: 'short-frequent', label: '🔄 Many short breaks', desc: 'Every 25–30 minutes' },
      { value: 'long-infrequent', label: '🛋 Fewer, longer breaks', desc: 'Every 2 hours' },
      { value: 'natural', label: '🌿 When it feels natural', desc: 'No fixed schedule' },
    ]
  },
  {
    id: 'morningRoutine',
    question: 'What does your ideal morning look like?',
    options: [
      { value: 'structured', label: '📋 Strict routine every day', desc: 'Same steps, every morning' },
      { value: 'flexible', label: '🎲 Flexible, varies daily', desc: 'Adapt to the day' },
      { value: 'minimal', label: '⚡ Quick and efficient', desc: 'Get ready in 20 min' },
    ]
  },
  {
    id: 'exercisePreference',
    question: 'When do you prefer to exercise?',
    options: [
      { value: 'morning', label: '🌅 Morning workout', desc: 'Start the day active' },
      { value: 'afternoon', label: '🌤 Afternoon / midday', desc: 'Energy boost mid-day' },
      { value: 'evening', label: '🌆 Evening workout', desc: 'Wind down with movement' },
      { value: 'none', label: '💆 Not a priority right now', desc: 'Skip for now' },
    ]
  },
  {
    id: 'priorities',
    question: 'What are your top priorities right now? (pick all that apply)',
    multi: true,
    options: [
      { value: 'academics', label: '🎓 Academic performance' },
      { value: 'health', label: '💪 Health & fitness' },
      { value: 'side-projects', label: '🚀 Personal projects' },
      { value: 'social', label: '👥 Social connections' },
      { value: 'mental-health', label: '🧘 Mental wellness' },
      { value: 'career', label: '💼 Career development' },
    ]
  },
  {
    id: 'stressResponse',
    question: 'When you feel overwhelmed, you tend to:',
    options: [
      { value: 'push-through', label: '💪 Push through and work harder', desc: 'Productive anxiety' },
      { value: 'break', label: '🛑 Take a proper break first', desc: 'Reset then continue' },
      { value: 'small-tasks', label: '📝 Start with small wins', desc: 'Build momentum' },
      { value: 'plan', label: '🗺 Write out a plan first', desc: 'Clarity before action' },
    ]
  },
  {
    id: 'goals',
    question: 'Describe your main goal in 1 sentence',
    type: 'text',
    placeholder: 'e.g. "Improve my grades while building a healthy daily routine"',
  },
];

export default function ScheduleQuiz({ data, updateData, showNotification }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(data.quizProfile);

  const current = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;
  const progress = ((step) / QUESTIONS.length) * 100;

  const answer = (val) => {
    if (current.multi) {
      const cur = answers[current.id] || [];
      const updated = cur.includes(val) ? cur.filter(v=>v!==val) : [...cur, val];
      setAnswers(a => ({...a, [current.id]: updated}));
    } else {
      setAnswers(a => ({...a, [current.id]: val}));
      if (!isLast) setTimeout(() => setStep(s=>s+1), 280);
    }
  };

  const submit = async () => {
    if (!data.settings.apiKey) {
      showNotification('Add API key in Settings first', 'error');
      return;
    }
    setLoading(true);
    try {
      const profile = await runScheduleQuiz(data.settings.apiKey, answers);
      updateData({ quizProfile: profile });
      setResult(profile);
      showNotification('Schedule profile created!');
    } catch(e) {
      showNotification('AI failed: ' + e.message, 'error');
    }
    setLoading(false);
  };

  const retake = () => {
    setStep(0);
    setAnswers({});
    setResult(null);
    updateData({ quizProfile: null });
  };

  if (result && !loading) {
    return (
      <div style={{ padding:'40px 36px', maxWidth:680, margin:'0 auto' }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <CheckCircle2 size={48} color="var(--accent2)" strokeWidth={1.5} style={{ margin:'0 auto 12px', display:'block' }} />
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:300 }}>Your Schedule Profile</h1>
          <p style={{ color:'var(--text2)', fontSize:14, marginTop:4 }}>Based on your answers, here's how Flow will plan your days</p>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Recommendation */}
          <div style={{ background:'linear-gradient(135deg, var(--accent-light), var(--purple-light))', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
            <p style={{ fontSize:14, color:'var(--text)', lineHeight:1.7 }}>{result.recommendation}</p>
          </div>

          {/* Key attributes */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {[
              { label:'Focus style', value:result.focusStyle },
              { label:'Peak energy', value:result.energyPeak },
              { label:'Study method', value:result.studyMethod },
              { label:'Work style', value:result.workStyle },
            ].map(item => (
              <div key={item.label} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'12px 16px' }}>
                <div style={{ fontSize:11, color:'var(--text3)', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.3px' }}>{item.label}</div>
                <div style={{ fontSize:14, fontWeight:500, textTransform:'capitalize' }}>{(item.value||'').replace(/-/g,' ')}</div>
              </div>
            ))}
          </div>

          {/* Priorities */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'14px 16px' }}>
            <div style={{ fontSize:12, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', marginBottom:8 }}>Key Priorities</div>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {result.priorities?.map((p,i) => <span key={i} className="tag tag-amber">{p}</span>)}
            </div>
          </div>

          {/* Suggested blocks */}
          {result.suggestedScheduleBlocks?.length > 0 && (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'14px 16px' }}>
              <div style={{ fontSize:12, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', marginBottom:10 }}>Suggested Daily Blocks</div>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {result.suggestedScheduleBlocks.map((b,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:12, fontWeight:600, color:'var(--text3)', width:44 }}>{b.time}</span>
                    <span style={{ flex:1, fontSize:13 }}>{b.label}</span>
                    <span style={{ fontSize:11, color:'var(--text3)' }}>{b.duration}min</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display:'flex', gap:10, marginTop:4 }}>
            <button className="btn btn-secondary" onClick={retake}>Retake quiz</button>
            <button className="btn btn-primary" onClick={() => showNotification('Profile saved! Generate today\'s plan in Today\'s Plan.')}>
              ✓ Profile saved
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding:'40px 36px', maxWidth:620, margin:'0 auto' }}>
      {/* Header */}
      <div style={{ textAlign:'center', marginBottom:32 }}>
        <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'var(--accent-light)', borderRadius:99, padding:'4px 12px', fontSize:12, color:'var(--accent)', fontWeight:500, marginBottom:12 }}>
          <Sparkles size={12}/> AI Schedule Quiz
        </div>
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:26, fontWeight:300, marginBottom:6 }}>How do you work best?</h1>
        <p style={{ color:'var(--text2)', fontSize:13 }}>Question {step+1} of {QUESTIONS.length}</p>
        <div style={{ marginTop:12 }}>
          <div className="progress-bar" style={{ height:4 }}>
            <div className="progress-fill" style={{ width:`${progress}%`, transition:'width 0.3s ease' }} />
          </div>
        </div>
      </div>

      {/* Question card */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16, padding:28 }}>
        <h2 style={{ fontFamily:'var(--font-display)', fontWeight:400, fontSize:20, marginBottom:20 }}>
          {current.question}
        </h2>

        {current.type === 'text' ? (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <textarea
              placeholder={current.placeholder}
              value={answers[current.id] || ''}
              onChange={e => setAnswers(a=>({...a,[current.id]:e.target.value}))}
              rows={3} style={{ resize:'none', fontSize:14 }}
            />
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {current.options.map(opt => {
              const selected = current.multi
                ? (answers[current.id]||[]).includes(opt.value)
                : answers[current.id] === opt.value;
              return (
                <button key={opt.value} onClick={() => answer(opt.value)}
                  style={{
                    display:'flex', alignItems:'center', gap:12, padding:'12px 16px',
                    borderRadius:10, border:`1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                    background: selected ? 'var(--accent-light)' : 'var(--surface2)',
                    cursor:'pointer', textAlign:'left', fontFamily:'var(--font-body)',
                    transition:'all 0.15s',
                  }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight: selected ? 600 : 400, color:'var(--text)' }}>{opt.label}</div>
                    {opt.desc && <div style={{ fontSize:12, color:'var(--text3)', marginTop:1 }}>{opt.desc}</div>}
                  </div>
                  {selected && (
                    <div style={{ width:18, height:18, borderRadius:'50%', background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <svg width="10" height="8" fill="none" viewBox="0 0 10 8"><path d="M1 4l3 3L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Navigation */}
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:20 }}>
          <button className="btn btn-ghost" onClick={() => setStep(s=>s-1)} disabled={step===0}>
            <ArrowLeft size={14}/> Back
          </button>
          {(current.multi || current.type === 'text' || isLast) && (
            <button
              className="btn btn-primary"
              onClick={isLast ? submit : () => setStep(s=>s+1)}
              disabled={isLast && loading}
            >
              {isLast ? (
                loading ? <><span className="loading-dot"/><span className="loading-dot"/><span className="loading-dot"/> Analysing…</> : <><Sparkles size={14}/> Create my profile</>
              ) : (
                <>Next <ArrowRight size={14}/></>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Skip */}
      {!isLast && (
        <button onClick={() => setStep(s=>s+1)}
          style={{ display:'block', margin:'12px auto 0', background:'none', border:'none', color:'var(--text3)', fontSize:13, cursor:'pointer' }}>
          Skip this question
        </button>
      )}
    </div>
  );
}
