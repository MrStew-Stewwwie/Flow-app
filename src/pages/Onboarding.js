import React, { useState } from 'react';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

const STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to Flow',
    subtitle: 'Your personal command center for a focused, intentional life.',
  },
  {
    id: 'name',
    title: 'What should I call you?',
    subtitle: 'Personalise your workspace.',
  },
  {
    id: 'api',
    title: 'Connect your AI',
    subtitle: 'Flow uses Claude AI to build your daily plan. Add your Anthropic API key.',
  },
  {
    id: 'schedule',
    title: 'Your day structure',
    subtitle: 'Tell me when your day starts and ends.',
  },
  {
    id: 'done',
    title: "You're all set!",
    subtitle: 'Start with a quick AI quiz to personalise your schedule.',
  },
];

export default function Onboarding({ updateSettings, onComplete, updateData }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', apiKey: '',
    wakeTime: '07:00', sleepTime: '23:00',
    workStart: '09:00', workEnd: '17:00',
  });

  const current = STEPS[step];

  const next = () => {
    if (step === STEPS.length - 1) {
      updateSettings({ ...form, onboardingDone: true });
    } else {
      setStep(s => s + 1);
    }
  };

  const canContinue = () => {
    if (current.id === 'name') return form.name.trim().length > 0;
    if (current.id === 'api') return form.apiKey.trim().length > 10;
    return true;
  };

  return (
    <div style={{
      minHeight:'100vh', background:'var(--bg)',
      display:'flex', alignItems:'center', justifyContent:'center',
      padding:20,
    }}>
      <div style={{ width:'100%', maxWidth:480 }}>
        {/* Progress dots */}
        <div style={{ display:'flex', gap:6, justifyContent:'center', marginBottom:40 }}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={{
              width: i === step ? 20 : 6, height:6,
              borderRadius:99,
              background: i <= step ? 'var(--accent)' : 'var(--border2)',
              transition:'all 0.3s ease',
            }} />
          ))}
        </div>

        {/* Card */}
        <div style={{
          background:'var(--surface)', borderRadius:20,
          border:'1px solid var(--border)',
          padding:40,
          boxShadow:'var(--shadow-lg)',
        }}>
          {/* Icon */}
          {current.id === 'welcome' && (
            <div style={{ textAlign:'center', marginBottom:24 }}>
              <div style={{
                width:64, height:64, borderRadius:18,
                background:'linear-gradient(135deg, var(--accent-light), var(--purple-light))',
                display:'flex', alignItems:'center', justifyContent:'center',
                margin:'0 auto 16px',
              }}>
                <Sparkles size={28} color="var(--accent)" />
              </div>
            </div>
          )}
          {current.id === 'done' && (
            <div style={{ textAlign:'center', marginBottom:24 }}>
              <CheckCircle2 size={52} color="var(--accent2)" strokeWidth={1.5} style={{ margin:'0 auto 16px', display:'block' }} />
            </div>
          )}

          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:400, marginBottom:8, textAlign: ['welcome','done'].includes(current.id) ? 'center' : 'left' }}>
            {current.title}
          </h1>
          <p style={{ color:'var(--text2)', marginBottom:28, textAlign: ['welcome','done'].includes(current.id) ? 'center' : 'left', lineHeight:1.6 }}>
            {current.subtitle}
          </p>

          {/* Step content */}
          {current.id === 'welcome' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:8 }}>
              {['AI-powered daily planning', 'Habit tracking with streaks', 'Toddle assignment integration', 'Smart study scheduling', 'Cloud-synced notes & tasks'].map(f => (
                <div key={f} style={{ display:'flex', alignItems:'center', gap:10, fontSize:14, color:'var(--text2)' }}>
                  <CheckCircle2 size={15} color="var(--accent2)" />
                  {f}
                </div>
              ))}
            </div>
          )}

          {current.id === 'name' && (
            <input
              type="text" placeholder="Your name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              style={{ fontSize:18, padding:'12px 16px' }}
              autoFocus
            />
          )}

          {current.id === 'api' && (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <input
                type="text" placeholder="sk-ant-api03-..."
                value={form.apiKey}
                onChange={e => setForm(f => ({ ...f, apiKey: e.target.value }))}
                autoFocus
              />
              <p style={{ fontSize:12, color:'var(--text3)', lineHeight:1.5 }}>
                Get your key at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color:'var(--accent)' }}>console.anthropic.com</a>. 
                Your key is stored locally and never sent to any server except Anthropic directly.
              </p>
              <p style={{ fontSize:12, color:'var(--text3)' }}>
                You can skip this and add it later in Settings.
              </p>
            </div>
          )}

          {current.id === 'schedule' && (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:5 }}>Wake up</label>
                  <input type="time" value={form.wakeTime} onChange={e => setForm(f => ({ ...f, wakeTime: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:5 }}>Sleep time</label>
                  <input type="time" value={form.sleepTime} onChange={e => setForm(f => ({ ...f, sleepTime: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:5 }}>Work starts</label>
                  <input type="time" value={form.workStart} onChange={e => setForm(f => ({ ...f, workStart: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize:12, color:'var(--text2)', display:'block', marginBottom:5 }}>Work ends</label>
                  <input type="time" value={form.workEnd} onChange={e => setForm(f => ({ ...f, workEnd: e.target.value }))} />
                </div>
              </div>
            </div>
          )}

          {current.id === 'done' && (
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:8 }}>
              <p style={{ fontSize:14, color:'var(--text2)', textAlign:'center', lineHeight:1.7 }}>
                Head to <strong>AI Schedule Quiz</strong> first to tell me how you work best. Then I'll generate your personalised daily plan every morning.
              </p>
            </div>
          )}

          {/* Actions */}
          <div style={{ marginTop:28, display:'flex', gap:10, justifyContent:'flex-end' }}>
            {step > 0 && current.id !== 'done' && (
              <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>Back</button>
            )}
            {current.id === 'api' && (
              <button className="btn btn-ghost" onClick={next}>Skip for now</button>
            )}
            <button
              className="btn btn-primary btn-lg"
              onClick={next}
              disabled={!canContinue() && current.id !== 'api' && current.id !== 'done' && current.id !== 'welcome' && current.id !== 'schedule'}
              style={{ display:'flex', alignItems:'center', gap:8 }}
            >
              {current.id === 'done' ? "Let's go" : 'Continue'}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
