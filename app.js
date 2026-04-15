const STORAGE_KEY = 'training_sessions';

function getSessions() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveSessions(sessions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isThisWeek(dateStr) {
  const now = new Date();
  const d = new Date(dateStr + 'T00:00:00');
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + 1);
  startOfWeek.setHours(0, 0, 0, 0);
  return d >= startOfWeek;
}

function updateStats(sessions) {
  const total = sessions.length;
  const totalMins = sessions.reduce((sum, s) => sum + Number(s.duration), 0);
  const hours = (totalMins / 60).toFixed(1);
  const week = sessions.filter(s => isThisWeek(s.date)).length;

  document.getElementById('totalSessions').textContent = total;
  document.getElementById('totalHours').textContent = hours;
  document.getElementById('thisWeek').textContent = week;
}

function renderList(filter = 'all') {
  const sessions = getSessions();
  const list = document.getElementById('sessionList');
  const filtered = filter === 'all' ? sessions : sessions.filter(s => s.type === filter);

  if (filtered.length === 0) {
    list.innerHTML = '<li class="empty-state">No sessions found.</li>';
    return;
  }

  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

  list.innerHTML = sorted.map(s => `
    <li class="session-item">
      <div class="session-info">
        <div class="session-top">
          <span class="session-type">${s.type}</span>
          <span class="session-badge">${s.duration} min</span>
        </div>
        <div class="session-meta">${formatDate(s.date)}</div>
        ${s.notes ? `<div class="session-notes">"${s.notes}"</div>` : ''}
      </div>
      <button class="btn-delete" data-id="${s.id}">✕</button>
    </li>
  `).join('');

  list.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteSession(btn.dataset.id));
  });
}

function deleteSession(id) {
  const sessions = getSessions().filter(s => s.id !== id);
  saveSessions(sessions);
  updateStats(sessions);
  renderList(document.getElementById('filterType').value);
}

document.getElementById('logForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const session = {
    id: Date.now().toString(),
    date: document.getElementById('date').value,
    type: document.getElementById('type').value,
    duration: document.getElementById('duration').value,
    notes: document.getElementById('notes').value.trim(),
  };

  const sessions = getSessions();
  sessions.push(session);
  saveSessions(sessions);
  updateStats(sessions);
  renderList(document.getElementById('filterType').value);
  this.reset();
});

document.getElementById('filterType').addEventListener('change', function () {
  renderList(this.value);
});

// Set today's date as default
document.getElementById('date').value = new Date().toISOString().split('T')[0];

// Initial render
const initial = getSessions();
updateStats(initial);
renderList();
