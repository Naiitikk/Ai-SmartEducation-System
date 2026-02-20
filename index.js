const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const app = express()
const port = process.env.PORT || 3001
const DB_FILE = path.join(__dirname, 'db.json')

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }))
app.use(express.json())

// ─── Persistence helpers ──────────────────────────────────────────────────────
function loadDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) }
  catch { return { users: {}, todos: {}, timetable: {}, materials: {}, alarms: {}, notifications: {}, chat: {}, progress: {} } }
}

function saveDB(db) {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)) } catch (e) { console.error('DB write error', e) }
}

let DB = loadDB()

// ─── Active tokens map  { token -> userId } ──────────────────────────────────
const tokens = new Map()

// ─── Auth middleware ──────────────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const token = req.headers['x-auth-token'] || ''
  const userId = tokens.get(token)
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  req.userId = userId
  next()
}

// ─── Helper ───────────────────────────────────────────────────────────────────
function uid() { return crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(12).toString('hex') }
function getUserData(userId, key, defaultVal) { return (DB[key] && DB[key][userId]) || defaultVal }
function setUserData(userId, key, val) {
  if (!DB[key]) DB[key] = {}
  DB[key][userId] = val
  saveDB(DB)
}

// ─── Demo users ───────────────────────────────────────────────────────────────
const DEMO_USERS = {
  'naitik@educloud.dev':  { id: 'user-naitik', name: 'Naitik Singh',     role: 'student', email: 'naitik@educloud.dev',  avatar: '🧑‍💻', bio: 'Passionate about learning and technology.',  gpa: '8.6', joined: 'Feb 2025' },
  'priya@educloud.dev':   { id: 'user-priya',  name: 'Priya Instructor', role: 'teacher', email: 'priya@educloud.dev',   avatar: '👩‍🏫', bio: 'Educator & ML researcher.',                   gpa: '9.2', joined: 'Jan 2024' },
  'demo@educloud.dev':    { id: 'user-demo',   name: 'Demo Student',     role: 'student', email: 'demo@educloud.dev',    avatar: '🎓',   bio: 'EduCloud demo account.',                       gpa: '7.5', joined: 'Mar 2025' },
}

// ─── AI Mentor responses ──────────────────────────────────────────────────────
const AI_PATTERNS = [
  { match: /gradient|descent/i,           reply: "Gradient descent is an optimization algorithm. Imagine you're on a hilly landscape in fog — to find the lowest valley, you take small steps downhill. The 'gradient' tells you direction, and the 'learning rate' controls step size. Too large and you overshoot; too small and training takes forever." },
  { match: /gpa|grade|marks/i,            reply: "To improve your GPA: (1) Attend all classes, take active notes. (2) Start assignments early. (3) Visit teachers during office hours. (4) Form study groups. (5) Use spaced repetition for revision. Small consistent effort beats cramming every time! 📈" },
  { match: /study plan|exam|revision/i,   reply: "Proven study plan: Week 1–2 — review notes, create summary sheets. Week 3 — attempt past papers under timed conditions. Week 4 — focus on weak areas. Daily: 2-hour focused sessions with Pomodoro breaks. Use active recall, not passive re-reading." },
  { match: /overfit/i,                    reply: "Overfitting means the model memorizes training data including noise, so it fails on new data. Fixes: more training data, regularization (L1/L2), dropout, cross-validation, or simpler architecture." },
  { match: /time management|schedule/i,   reply: "Top time-management tips: (1) Time-blocking — schedule specific activities. (2) Eisenhower Matrix for priorities. (3) Set daily top-3 goals each morning. (4) Batch similar tasks. (5) Weekly Sunday review and planning." },
  { match: /neural|deep learning/i,       reply: "Neural networks are layers of interconnected nodes inspired by the brain. Input → hidden layers (learning increasingly abstract features) → output. Training uses backpropagation + gradient descent to minimize prediction error." },
  { match: /python|programming/i,         reply: "For Python mastery: practice on LeetCode/HackerRank daily, build real projects (not just tutorials), read well-written open-source code, and use type hints for better code quality. Consistency over intensity!" },
  { match: /stress|anxious|tired|burnout/i, reply: "It's okay to feel overwhelmed sometimes. Try the 4-7-8 breathing technique, take short walks between study sessions, sleep 7–8 hours, and remember: progress, not perfection. A rested brain learns 40% better than a tired one. 🧠💙" },
  { match: /machine learning|ml/i,        reply: "To get started with ML: learn Python + NumPy/Pandas basics, then Andrew Ng's ML course. Practice on Kaggle datasets. Key concepts: supervised/unsupervised learning, evaluation metrics, feature engineering, and model selection." },
]
const AI_FALLBACK = [
  "Great question! The key is to break it into smaller parts and understand fundamentals first. Try explaining it back to yourself (Feynman technique) to test your understanding.",
  "Based on your progress, I'd recommend focusing on consistent daily practice over long irregular sessions. Research shows 30 min/day beats 3 hours once a week.",
  "Active recall is one of the most effective study techniques. Instead of re-reading, test yourself — use flashcards, practice questions, or explain concepts out loud.",
  "Let's approach this systematically. Start with the basics, build mental models, then connect new knowledge to what you already know. What specifically are you finding challenging?",
  "Remember: mistakes are how we learn. Every error is diagnostic data. Instead of being discouraged, ask 'what does this mistake tell me about my understanding?'",
]
function getAIReply(msg) {
  for (const p of AI_PATTERNS) { if (p.match.test(msg)) return p.reply }
  return AI_FALLBACK[Math.floor(Math.random() * AI_FALLBACK.length)]
}

// ─── Sample data seeds ────────────────────────────────────────────────────────
function seedUserData(userId) {
  if (!getUserData(userId, 'todos', null)) {
    setUserData(userId, 'todos', [
      { id: uid(), text: 'Complete JavaScript async/await exercises', priority: 'high', category: 'Study', done: false, dueDate: '2026-02-21' },
      { id: uid(), text: 'Submit ML project proposal', priority: 'high', category: 'Assignment', done: false, dueDate: '2026-02-22' },
      { id: uid(), text: 'Review Data Structures notes', priority: 'medium', category: 'Study', done: true, dueDate: '2026-02-20' },
    ])
  }
  if (!getUserData(userId, 'timetable', null)) {
    setUserData(userId, 'timetable', [
      { id: uid(), subject: 'Machine Learning', day: 'Mon', time: '09:00', duration: 60, teacher: 'Dr. Sharma', room: 'Lab 3', color: 'from-indigo-500 to-purple-600' },
      { id: uid(), subject: 'Data Structures', day: 'Tue', time: '11:00', duration: 90, teacher: 'Prof. Mehta', room: 'Room 201', color: 'from-sky-500 to-cyan-600' },
      { id: uid(), subject: 'Web Development', day: 'Wed', time: '14:00', duration: 60, teacher: 'Ms. Kapoor', room: 'Lab 1', color: 'from-emerald-500 to-teal-600' },
    ])
  }
  if (!getUserData(userId, 'alarms', null)) {
    setUserData(userId, 'alarms', [
      { id: uid(), label: 'Morning Study Session', time: '07:00', days: ['Mon','Tue','Wed','Thu','Fri'], sound: 'Default Beep', active: true, snooze: 5 },
      { id: uid(), label: 'Evening Revision', time: '20:00', days: ['Mon','Wed','Fri'], sound: 'Gentle Bell', active: false, snooze: 10 },
    ])
  }
  if (!getUserData(userId, 'notifications', null)) {
    setUserData(userId, 'notifications', [
      { id: uid(), type: 'achievement', title: '🏆 Achievement Unlocked!', body: "You've maintained a 7-day study streak!", ts: Date.now() - 7200000, read: false },
      { id: uid(), type: 'deadline', title: 'ML Assignment Due', body: 'Your ML Assignment #3 is due in 24 hours.', ts: Date.now() - 3600000, read: false },
      { id: uid(), type: 'course', title: 'New Lecture Available', body: 'Deep Learning — Lecture 9: Transformers is live.', ts: Date.now() - 36000000, read: true },
    ])
  }
  if (!getUserData(userId, 'materials', null)) {
    setUserData(userId, 'materials', [
      { id: uid(), title: 'ML Notes — Chapter 5', type: 'document', subject: 'Machine Learning', desc: 'Neural networks fundamentals', tags: ['ml', 'neural'], url: '#', starred: true },
      { id: uid(), title: 'React Hooks Tutorial', type: 'video', subject: 'Web Development', desc: 'Complete hooks guide', tags: ['react', 'hooks'], url: '#', starred: false },
    ])
  }
  if (!getUserData(userId, 'progress', null)) {
    setUserData(userId, 'progress', {
      gpa: 8.6, avgScore: 82, studyHours: 142, streak: 7,
      weekly: [
        { week: 'W1', score: 72 }, { week: 'W2', score: 78 }, { week: 'W3', score: 75 },
        { week: 'W4', score: 85 }, { week: 'W5', score: 80 }, { week: 'W6', score: 88 },
      ],
      subjects: [
        { name: 'Machine Learning', score: 88 }, { name: 'Data Structures', score: 76 },
        { name: 'Web Development', score: 91 }, { name: 'System Design', score: 70 },
        { name: 'Algorithms', score: 83 },
      ],
    })
  }
  if (!getUserData(userId, 'chat', null)) {
    setUserData(userId, 'chat', [
      { id: uid(), role: 'ai', text: "Hey! 👋 I'm your AI Mentor. Ask me anything about your studies, learning strategies, or course concepts.", ts: Date.now() - 5000 }
    ])
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// ROUTES
// ══════════════════════════════════════════════════════════════════════════════

// Health
app.get('/', (req, res) => res.json({ message: 'EduCloud API running', version: '2.0', timestamp: new Date().toISOString() }))

// ─── Auth ─────────────────────────────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body
  // Role-based demo login (any password accepted for demo accounts)
  let userProfile = DEMO_USERS[email?.toLowerCase()] || null

  // If unknown email but role provided, create session profile
  if (!userProfile && email) {
    const id = `user-${uid()}`
    userProfile = { id, name: email.split('@')[0], role: role || 'student', email, avatar: role === 'teacher' ? '👩‍🏫' : '🧑‍💻', bio: '', gpa: '8.0', joined: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) }
    DEMO_USERS[email.toLowerCase()] = userProfile
  }
  if (!userProfile) return res.status(400).json({ error: 'Invalid credentials' })

  let token = uid()
  tokens.set(token, userProfile.id)

  // Ensure user profile is in DB
  if (!DB.users) DB.users = {}
  if (!DB.users[userProfile.id]) DB.users[userProfile.id] = userProfile
  saveDB(DB)

  seedUserData(userProfile.id)
  res.json({ token, user: DB.users[userProfile.id] })
})

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = DB.users && DB.users[req.userId]
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(user)
})

app.post('/api/auth/logout', authMiddleware, (req, res) => {
  const token = req.headers['x-auth-token']
  tokens.delete(token)
  res.json({ success: true })
})

// ─── Profile ──────────────────────────────────────────────────────────────────
app.put('/api/profile', authMiddleware, (req, res) => {
  const { name, email, bio, avatar, gpa } = req.body
  const user = (DB.users && DB.users[req.userId]) || {}
  const updated = { ...user, ...(name && { name }), ...(email && { email }), ...(bio !== undefined && { bio }), ...(avatar && { avatar }), ...(gpa && { gpa }) }
  if (!DB.users) DB.users = {}
  DB.users[req.userId] = updated
  saveDB(DB)
  res.json(updated)
})

// ─── Todos ────────────────────────────────────────────────────────────────────
app.get('/api/todos', authMiddleware, (req, res) => res.json(getUserData(req.userId, 'todos', [])))
app.post('/api/todos', authMiddleware, (req, res) => {
  const todos = getUserData(req.userId, 'todos', [])
  const item = { id: uid(), ...req.body, done: false }
  todos.unshift(item)
  setUserData(req.userId, 'todos', todos)
  res.json(item)
})
app.put('/api/todos/:id', authMiddleware, (req, res) => {
  const todos = getUserData(req.userId, 'todos', [])
  const idx = todos.findIndex(t => t.id == req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  todos[idx] = { ...todos[idx], ...req.body }
  setUserData(req.userId, 'todos', todos)
  res.json(todos[idx])
})
app.delete('/api/todos/:id', authMiddleware, (req, res) => {
  const todos = getUserData(req.userId, 'todos', [])
  setUserData(req.userId, 'todos', todos.filter(t => t.id != req.params.id))
  res.json({ success: true })
})

// ─── Timetable ────────────────────────────────────────────────────────────────
app.get('/api/timetable', authMiddleware, (req, res) => res.json(getUserData(req.userId, 'timetable', [])))
app.post('/api/timetable', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'timetable', [])
  const item = { id: uid(), ...req.body }
  items.push(item)
  setUserData(req.userId, 'timetable', items)
  res.json(item)
})
app.put('/api/timetable/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'timetable', [])
  const idx = items.findIndex(i => i.id == req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  items[idx] = { ...items[idx], ...req.body }
  setUserData(req.userId, 'timetable', items)
  res.json(items[idx])
})
app.delete('/api/timetable/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'timetable', [])
  setUserData(req.userId, 'timetable', items.filter(i => i.id != req.params.id))
  res.json({ success: true })
})

// ─── Study Materials ──────────────────────────────────────────────────────────
app.get('/api/materials', authMiddleware, (req, res) => res.json(getUserData(req.userId, 'materials', [])))
app.post('/api/materials', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'materials', [])
  const item = { id: uid(), starred: false, ...req.body }
  items.push(item)
  setUserData(req.userId, 'materials', items)
  res.json(item)
})
app.put('/api/materials/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'materials', [])
  const idx = items.findIndex(i => i.id == req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  items[idx] = { ...items[idx], ...req.body }
  setUserData(req.userId, 'materials', items)
  res.json(items[idx])
})
app.delete('/api/materials/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'materials', [])
  setUserData(req.userId, 'materials', items.filter(i => i.id != req.params.id))
  res.json({ success: true })
})

// ─── Alarms ───────────────────────────────────────────────────────────────────
app.get('/api/alarms', authMiddleware, (req, res) => res.json(getUserData(req.userId, 'alarms', [])))
app.post('/api/alarms', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'alarms', [])
  const item = { id: uid(), active: true, ...req.body }
  items.push(item)
  setUserData(req.userId, 'alarms', items)
  res.json(item)
})
app.put('/api/alarms/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'alarms', [])
  const idx = items.findIndex(i => i.id == req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  items[idx] = { ...items[idx], ...req.body }
  setUserData(req.userId, 'alarms', items)
  res.json(items[idx])
})
app.delete('/api/alarms/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'alarms', [])
  setUserData(req.userId, 'alarms', items.filter(i => i.id != req.params.id))
  res.json({ success: true })
})

// ─── Notifications ────────────────────────────────────────────────────────────
app.get('/api/notifications', authMiddleware, (req, res) => res.json(getUserData(req.userId, 'notifications', [])))
app.put('/api/notifications/read-all', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'notifications', []).map(n => ({ ...n, read: true }))
  setUserData(req.userId, 'notifications', items)
  res.json(items)
})
app.put('/api/notifications/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'notifications', [])
  const idx = items.findIndex(i => i.id == req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  items[idx] = { ...items[idx], ...req.body }
  setUserData(req.userId, 'notifications', items)
  res.json(items[idx])
})
app.delete('/api/notifications/:id', authMiddleware, (req, res) => {
  const items = getUserData(req.userId, 'notifications', [])
  setUserData(req.userId, 'notifications', items.filter(i => i.id != req.params.id))
  res.json({ success: true })
})
app.delete('/api/notifications', authMiddleware, (req, res) => {
  setUserData(req.userId, 'notifications', [])
  res.json({ success: true })
})

// ─── Mentor Chat ──────────────────────────────────────────────────────────────
app.get('/api/mentor/chat', authMiddleware, (req, res) => res.json(getUserData(req.userId, 'chat', [])))
app.post('/api/mentor/chat', authMiddleware, (req, res) => {
  const { message } = req.body
  if (!message) return res.status(400).json({ error: 'message required' })
  const history = getUserData(req.userId, 'chat', [])
  const userMsg = { id: uid(), role: 'user', text: message, ts: Date.now() }
  const aiMsg   = { id: uid(), role: 'ai', text: getAIReply(message), ts: Date.now() + 100 }
  history.push(userMsg, aiMsg)
  setUserData(req.userId, 'chat', history)
  res.json({ userMsg, aiMsg })
})
app.delete('/api/mentor/chat', authMiddleware, (req, res) => {
  const firstMsg = [{ id: uid(), role: 'ai', text: "Chat cleared! Ready to help you learn. What would you like to explore?", ts: Date.now() }]
  setUserData(req.userId, 'chat', firstMsg)
  res.json(firstMsg)
})

// ─── Progress ─────────────────────────────────────────────────────────────────
app.get('/api/progress', authMiddleware, (req, res) => res.json(getUserData(req.userId, 'progress', {})))
app.put('/api/progress', authMiddleware, (req, res) => {
  const current = getUserData(req.userId, 'progress', {})
  const updated = { ...current, ...req.body }
  setUserData(req.userId, 'progress', updated)
  res.json(updated)
})

// ─── Dashboard stats ──────────────────────────────────────────────────────────
app.get('/api/dashboard', authMiddleware, (req, res) => {
  const todos   = getUserData(req.userId, 'todos', [])
  const alarms  = getUserData(req.userId, 'alarms', [])
  const notes   = getUserData(req.userId, 'notifications', [])
  const prog    = getUserData(req.userId, 'progress', {})
  const materials = getUserData(req.userId, 'materials', [])
  res.json({
    pendingTasks:   todos.filter(t => !t.done).length,
    completedTasks: todos.filter(t => t.done).length,
    activeAlarms:   alarms.filter(a => a.active).length,
    unreadNotifs:   notes.filter(n => !n.read).length,
    materialCount:  materials.length,
    gpa:            (DB.users?.[req.userId]?.gpa) || prog.gpa || '8.0',
    studyHours:     prog.studyHours || 0,
    streak:         prog.streak || 0,
  })
})

// ══════════════════════════════════════════════════════════════════════════════
app.listen(port, () => {
  console.log(`✅ EduCloud API running on http://localhost:${port}`)
  console.log(`   DB file: ${DB_FILE}`)
})
