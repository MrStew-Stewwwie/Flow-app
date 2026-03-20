const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

async function callClaude(apiKey, systemPrompt, userMessage, maxTokens = 1000) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${response.status}`);
  }
  const data = await response.json();
  return data.content[0]?.text || '';
}

export async function generateDailyPlan(apiKey, profile, tasks, habits, toddleAssignments, settings) {
  const system = `You are a personal productivity coach. Generate precise daily plans in JSON format only. No preamble, no markdown, pure JSON.`;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const urgentTasks = tasks.filter(t => !t.completed && (t.priority === 'high' || t.dueDate));
  const pendingHabits = habits.filter(h => h.active);
  const dueAssignments = toddleAssignments.filter(a => !a.submitted);

  const prompt = `Today is ${today}.
USER PROFILE: Wake: ${settings.wakeTime}, Sleep: ${settings.sleepTime}, Work: ${settings.workStart}–${settings.workEnd}
Focus style: ${profile?.focusStyle || 'balanced'}, Energy peak: ${profile?.energyPeak || 'morning'}, Study: ${profile?.studyMethod || 'mixed'}
Goals: ${profile?.goals || 'productivity and learning'}

PENDING TASKS: ${urgentTasks.slice(0,8).map(t=>`${t.title} [${t.priority}] ${t.dueDate?'due '+t.dueDate:''} ${t.estimatedTime?'~'+t.estimatedTime+'min':''}`).join(', ') || 'None'}
HABITS: ${pendingHabits.map(h=>h.title).join(', ') || 'None'}
TODDLE ASSIGNMENTS: ${dueAssignments.slice(0,5).map(a=>`${a.title} [${a.subject}] due ${a.dueDate}`).join(', ') || 'None'}

Respond with ONLY this JSON:
{"greeting":"2 sentence motivational message","theme":"one word theme","topPriorities":["p1","p2","p3"],"schedule":[{"time":"HH:MM","endTime":"HH:MM","title":"Activity","type":"work|study|habit|break|personal|exercise","description":"Exactly what to do","energy":"high|medium|low"}],"studyPlan":{"subjects":[{"subject":"...","duration":30,"method":"...","topics":["..."]}],"totalStudyTime":120},"habitReminders":["reminder1"],"aiTip":"one specific tip","estimatedProductivity":85}`;

  const text = await callClaude(apiKey, system, prompt, 2000);
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

export async function runScheduleQuiz(apiKey, answers) {
  const system = `You are a productivity coach. Respond ONLY with valid JSON, no other text.`;
  const prompt = `Analyse these quiz answers and create a productivity profile:
${JSON.stringify(answers, null, 2)}

Respond with ONLY this JSON:
{"focusStyle":"deep-work|pomodoro|time-blocking|free-flow","energyPeak":"early-morning|morning|afternoon|evening|night","studyMethod":"active-recall|spaced-repetition|mixed|reading|practice","breakStyle":"short-frequent|long-infrequent|natural","priorities":["area1","area2","area3"],"goals":"one sentence summary","workStyle":"structured|flexible|deadline-driven","recommendation":"2-3 sentence personalised recommendation","suggestedScheduleBlocks":[{"label":"Deep Work","time":"09:00","duration":90}],"weeklyFocusAreas":["area1","area2"]}`;
  const text = await callClaude(apiKey, system, prompt, 1000);
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

export async function breakdownTask(apiKey, task) {
  const system = `You are a task management expert. Respond ONLY with valid JSON.`;
  const prompt = `Break this task into subtasks: Title: ${task.title}, Description: ${task.description||'None'}, Due: ${task.dueDate||'No deadline'}, Priority: ${task.priority}
Respond: {"subtasks":[{"title":"...","estimatedMinutes":15}],"totalTime":90,"approach":"brief strategy"}`;
  const text = await callClaude(apiKey, system, prompt, 600);
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

export async function generateStudyPlan(apiKey, subjects, hoursAvailable, examDates) {
  const system = `You are a study coach. Respond ONLY with valid JSON.`;
  const prompt = `Create a study plan. Subjects: ${subjects.join(', ')}, Hours available: ${hoursAvailable}, Due dates: ${JSON.stringify(examDates)}
Respond: {"plan":[{"subject":"...","duration":45,"technique":"...","goals":["..."],"resources":"..."}],"tips":["tip1","tip2"]}`;
  const text = await callClaude(apiKey, system, prompt, 800);
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

export async function analyzeHabits(apiKey, habits, logs) {
  const system = `You are a habit coach. Respond ONLY with valid JSON.`;
  const prompt = `Analyse habits: ${JSON.stringify(habits)}, Logs: ${JSON.stringify(logs)}
Respond: {"insights":["insight1","insight2","insight3"],"bestHabit":"...","needsWork":"...","suggestion":"one actionable suggestion"}`;
  const text = await callClaude(apiKey, system, prompt, 600);
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

export async function askAI(apiKey, question, context) {
  const system = `You are Flow AI, a personal productivity assistant. Be concise and practical. Max 3 paragraphs.`;
  return callClaude(apiKey, system, `Context: ${JSON.stringify(context||{})}\n\nQuestion: ${question}`, 600);
}
