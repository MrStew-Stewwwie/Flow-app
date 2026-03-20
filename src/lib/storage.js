const STORAGE_KEY = 'flow_app_v2';

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    return { ...getDefaultData(), ...JSON.parse(raw) };
  } catch { return getDefaultData(); }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, lastSaved: new Date().toISOString() }));
    return true;
  } catch { return false; }
}

export function exportData() {
  const data = loadData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `flow-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click(); URL.revokeObjectURL(url);
}

export function importData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try { const data = JSON.parse(e.target.result); saveData(data); resolve(data); }
      catch { reject(new Error('Invalid file')); }
    };
    reader.readAsText(file);
  });
}

function getDefaultData() {
  return {
    settings: { theme: 'light', name: '', apiKey: '', wakeTime: '07:00', sleepTime: '23:00', workStart: '09:00', workEnd: '17:00', onboardingDone: false, toddleConnected: false, toddleUrl: '', defaultView: 'dashboard', pomodoroWork: 25, pomodoroBreak: 5 },
    habits: [], tasks: [], projects: [], notes: [], schedule: [], habitLogs: {}, taskLogs: {}, dailyPlans: {}, quizProfile: null, toddleAssignments: [], lastSaved: null,
  };
}

export function generateId() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }
export function getTodayKey() { return new Date().toISOString().split('T')[0]; }
export function formatDate(dateStr) { if (!dateStr) return ''; const d = new Date(dateStr); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
export function formatTime(timeStr) { if (!timeStr) return ''; const [h, m] = timeStr.split(':'); const hour = parseInt(h); return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`; }
export function getDayOfWeek() { return new Date().toLocaleDateString('en-US', { weekday: 'long' }); }
export function getGreeting() { const h = new Date().getHours(); if (h < 12) return 'Good morning'; if (h < 17) return 'Good afternoon'; return 'Good evening'; }
export function getSubjectColor(subject) { const colors = ['amber','green','blue','purple','red']; let hash = 0; for (let c of (subject||'')) hash = c.charCodeAt(0) + ((hash<<5)-hash); return colors[Math.abs(hash)%colors.length]; }
