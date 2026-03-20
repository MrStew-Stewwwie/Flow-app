import React, { useState } from 'react';
import { Moon, Sun, Download, Upload, Trash2, Key, Clock, Palette, Database, User, Bell } from 'lucide-react';
import { exportData, importData } from '../lib/storage';

export default function Settings({ data, updateData, updateSettings, showNotification }) {
  const s = data.settings;
  const [apiVisible, setApiVisible] = useState(false);

  const set = (k, v) => updateSettings({ [k]: v });

  const clearAllData = () => {
    if (window.confirm('This will delete ALL your data. Are you sure?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const imported = await importData(file);
      updateData(imported);
      showNotification('Data imported successfully!');
    } catch {
      showNotification('Invalid backup file', 'error');
    }
  };

  const resetOnboarding = () => {
    updateSettings({ onboardingDone: false });
    window.location.reload();
  };

  return (
    <div style={{ padding: '32px 36px', maxWidth: 680 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 300, marginBottom: 28 }}>Settings</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>

        <SettingsSection title="Profile" icon={User}>
          <SettingsRow label="Your name" desc="Used in greetings and personalisation">
            <input type="text" value={s.name || ''} onChange={e => set('name', e.target.value)}
              style={{ width: 200 }} placeholder="Your name" />
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="AI and Claude API" icon={Key}>
          <SettingsRow label="Anthropic API Key" desc="Required for AI features. Stored locally only.">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type={apiVisible ? 'text' : 'password'}
                value={s.apiKey || ''}
                onChange={e => set('apiKey', e.target.value)}
                placeholder="sk-ant-api03-..."
                style={{ width: 240 }}
              />
              <button className="btn btn-secondary btn-sm" onClick={() => setApiVisible(!apiVisible)}>
                {apiVisible ? 'Hide' : 'Show'}
              </button>
            </div>
          </SettingsRow>
          {!s.apiKey && (
            <div style={{ background: 'var(--info-light)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text2)', margin: '0 20px 14px' }}>
              Get your free API key at{' '}
              <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: 'var(--info)' }}>
                console.anthropic.com
              </a>
            </div>
          )}
        </SettingsSection>

        <SettingsSection title="Appearance" icon={Palette}>
          <SettingsRow label="Theme" desc="Light or dark mode">
            <div style={{ display: 'flex', gap: 6, background: 'var(--surface2)', borderRadius: 8, padding: 3 }}>
              {['light', 'dark'].map(t => (
                <button key={t} onClick={() => set('theme', t)}
                  style={{
                    padding: '6px 14px', borderRadius: 5, border: 'none', cursor: 'pointer',
                    background: s.theme === t ? 'var(--surface)' : 'transparent',
                    color: s.theme === t ? 'var(--text)' : 'var(--text2)',
                    fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: s.theme === t ? 500 : 400,
                    boxShadow: s.theme === t ? 'var(--shadow-sm)' : 'none',
                    display: 'flex', alignItems: 'center', gap: 5,
                    transition: 'all 0.15s',
                  }}>
                  {t === 'light' ? <Sun size={13} /> : <Moon size={13} />}
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </SettingsRow>
          <SettingsRow label="Default view" desc="Page shown on startup">
            <select value={s.defaultView || 'dashboard'} onChange={e => set('defaultView', e.target.value)} style={{ width: 160 }}>
              {['dashboard', 'today', 'tasks', 'habits', 'notes'].map(v => (
                <option key={v} value={v}>{v.charAt(0).toUpperCase() + v.slice(1)}</option>
              ))}
            </select>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="Daily Schedule" icon={Clock}>
          <SettingsRow label="Wake time" desc="When your day starts">
            <input type="time" value={s.wakeTime || '07:00'} onChange={e => set('wakeTime', e.target.value)} style={{ width: 130 }} />
          </SettingsRow>
          <SettingsRow label="Sleep time" desc="When your day ends">
            <input type="time" value={s.sleepTime || '23:00'} onChange={e => set('sleepTime', e.target.value)} style={{ width: 130 }} />
          </SettingsRow>
          <SettingsRow label="Work start" desc="Beginning of work hours">
            <input type="time" value={s.workStart || '09:00'} onChange={e => set('workStart', e.target.value)} style={{ width: 130 }} />
          </SettingsRow>
          <SettingsRow label="Work end" desc="End of work hours">
            <input type="time" value={s.workEnd || '17:00'} onChange={e => set('workEnd', e.target.value)} style={{ width: 130 }} />
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="Pomodoro Timer" icon={Bell}>
          <SettingsRow label="Work session" desc="Minutes per focus block">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="number" value={s.pomodoroWork || 25} onChange={e => set('pomodoroWork', parseInt(e.target.value))}
                style={{ width: 80 }} min={5} max={120} />
              <span style={{ fontSize: 13, color: 'var(--text2)' }}>min</span>
            </div>
          </SettingsRow>
          <SettingsRow label="Break duration" desc="Minutes per break">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="number" value={s.pomodoroBreak || 5} onChange={e => set('pomodoroBreak', parseInt(e.target.value))}
                style={{ width: 80 }} min={1} max={60} />
              <span style={{ fontSize: 13, color: 'var(--text2)' }}>min</span>
            </div>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="Data and Storage" icon={Database}>
          <SettingsRow label="Export backup" desc="Download all your data as JSON">
            <button className="btn btn-secondary btn-sm" onClick={exportData}>
              <Download size={13} /> Export
            </button>
          </SettingsRow>
          <SettingsRow label="Import backup" desc="Restore from a previous export">
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Upload size={13} /> Import
              <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
            </label>
          </SettingsRow>
          <div className="divider" style={{ margin: '0 20px' }} />
          <SettingsRow label="Reset onboarding" desc="Restart the setup wizard">
            <button className="btn btn-secondary btn-sm" onClick={resetOnboarding}>Reset</button>
          </SettingsRow>
          <SettingsRow label="Clear all data" desc="Permanently delete everything">
            <button className="btn btn-danger btn-sm" onClick={clearAllData}>
              <Trash2 size={13} /> Clear data
            </button>
          </SettingsRow>
        </SettingsSection>

        <div style={{ marginTop: 8, padding: '14px 18px', background: 'var(--surface2)', borderRadius: 10, fontSize: 12, color: 'var(--text3)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text2)' }}>Flow</strong> — Your AI productivity command center.
          <br />Data stored locally in your browser. Export regularly to avoid loss.
          <br />AI features powered by Anthropic Claude API (your key, your data).
        </div>
      </div>
    </div>
  );
}

function SettingsSection({ title, icon: Icon, children }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', marginBottom: 8 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Icon size={15} color="var(--text2)" />
        <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{title}</h3>
      </div>
      <div style={{ padding: '4px 0' }}>{children}</div>
    </div>
  );
}

function SettingsRow({ label, desc, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>
        {desc && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 1 }}>{desc}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}
