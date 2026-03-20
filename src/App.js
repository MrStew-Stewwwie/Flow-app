import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import { loadData, saveData, getTodayKey } from './lib/storage';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import TodayPlan from './pages/TodayPlan';
import Tasks from './pages/Tasks';
import Habits from './pages/Habits';
import Notes from './pages/Notes';
import Projects from './pages/Projects';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import ToddleIntegration from './pages/ToddleIntegration';
import StudyCenter from './pages/StudyCenter';
import ScheduleQuiz from './pages/ScheduleQuiz';

export default function App() {
  const [data, setData] = useState(null);
  const [view, setView] = useState('dashboard');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const d = loadData();
    setData(d);
    if (d.settings.theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

    // Listen for Toddle extension pushing data in
    const handleStorage = (e) => {
      if (e.key === 'flow_app_v2' && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          setData(updated);
          if (updated.settings?.theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
          setNotification({ msg: 'Toddle assignments synced!', type: 'success' });
          setTimeout(() => setNotification(null), 3000);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (!data) return;
    const timer = setTimeout(() => {
      setSaving(true);
      saveData(data);
      setLastSaved(new Date());
      setSaving(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [data]);

  const updateData = useCallback((updates) => setData(prev => ({ ...prev, ...updates })), []);

  const updateSettings = useCallback((updates) => {
    setData(prev => {
      const newSettings = { ...prev.settings, ...updates };
      if (updates.theme) document.documentElement.setAttribute('data-theme', updates.theme);
      return { ...prev, settings: newSettings };
    });
  }, []);

  const showNotification = useCallback((msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const logHabit = useCallback((habitId, value = true) => {
    const key = getTodayKey();
    setData(prev => ({ ...prev, habitLogs: { ...prev.habitLogs, [key]: { ...(prev.habitLogs[key] || {}), [habitId]: value } } }));
  }, []);

  const completeTask = useCallback((taskId) => {
    setData(prev => ({ ...prev, tasks: prev.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed, completedAt: new Date().toISOString() } : t) }));
  }, []);

  if (!data) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--text2)' }}>Loading Flow…</div>
    </div>
  );

  if (!data.settings.onboardingDone) return <Onboarding data={data} updateData={updateData} updateSettings={updateSettings} onComplete={() => updateSettings({ onboardingDone: true })} />;

  const ctx = { data, updateData, updateSettings, showNotification, logHabit, completeTask, setView };
  const pages = { dashboard: <Dashboard {...ctx} />, today: <TodayPlan {...ctx} />, tasks: <Tasks {...ctx} />, habits: <Habits {...ctx} />, notes: <Notes {...ctx} />, projects: <Projects {...ctx} />, toddle: <ToddleIntegration {...ctx} />, study: <StudyCenter {...ctx} />, quiz: <ScheduleQuiz {...ctx} />, settings: <Settings {...ctx} /> };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      <Sidebar view={view} setView={setView} data={data} saving={saving} lastSaved={lastSaved} />
      <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {pages[view] || <Dashboard {...ctx} />}
      </main>
      {notification && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, background: notification.type === 'error' ? 'var(--danger)' : 'var(--text)', color: 'var(--bg)', padding: '12px 20px', borderRadius: 10, boxShadow: 'var(--shadow-lg)', fontSize: 14, fontWeight: 500, animation: 'slideUp 0.2s ease' }}>
          {notification.msg}
        </div>
      )}
    </div>
  );
}
