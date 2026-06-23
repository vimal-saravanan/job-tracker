let apps = JSON.parse(localStorage.getItem('jobs')) || [];
let currentFilter = 'All';

const companyInput = document.getElementById('company');
const roleInput    = document.getElementById('role');
const dateInput    = document.getElementById('date');
const statusInput  = document.getElementById('status');
const addBtn       = document.getElementById('add-btn');
const appList      = document.getElementById('app-list');

function save() {
  localStorage.setItem('jobs', JSON.stringify(apps));
}

function updateStats() {
  document.getElementById('total').textContent            = apps.length;
  document.getElementById('count-applied').textContent   = apps.filter(a => a.status === 'Applied').length;
  document.getElementById('count-interview').textContent = apps.filter(a => a.status === 'Interview').length;
  document.getElementById('count-offer').textContent     = apps.filter(a => a.status === 'Offer').length;
  document.getElementById('count-rejected').textContent  = apps.filter(a => a.status === 'Rejected').length;
}

function render() {
  appList.innerHTML = '';

  const filtered = currentFilter === 'All' ? apps : apps.filter(a => a.status === currentFilter);

  filtered.forEach((app, index) => {
    const realIndex = apps.indexOf(app);
    const card = document.createElement('div');
    card.className = 'app-card';

    card.innerHTML = `
      <div class="card-top">
        <div class="app-info">
          <h3>${app.company}</h3>
          <p>${app.role} · ${app.date}</p>
        </div>
        <select class="status-edit badge-${app.status}" onchange="updateStatus(${realIndex}, this.value)">
          <option ${app.status === 'Applied'   ? 'selected' : ''}>Applied</option>
          <option ${app.status === 'Interview' ? 'selected' : ''}>Interview</option>
          <option ${app.status === 'Offer'     ? 'selected' : ''}>Offer</option>
          <option ${app.status === 'Rejected'  ? 'selected' : ''}>Rejected</option>
        </select>
        <button class="delete-btn" onclick="deleteApp(${realIndex})">Delete</button>
      </div>
      <textarea class="notes-input" placeholder="Notes — HR name, interview prep, follow-up date..." onchange="updateNotes(${realIndex}, this.value)">${app.notes || ''}</textarea>
    `;

    appList.appendChild(card);
  });

  updateStats();
}

addBtn.addEventListener('click', () => {
  const company = companyInput.value.trim();
  const role    = roleInput.value.trim();
  const date    = dateInput.value;
  const status  = statusInput.value;

  if (!company || !role || !date) {
    alert('Please fill in all fields!');
    return;
  }

  apps.push({ company, role, date, status, notes: '' });
  save();
  render();

  companyInput.value = '';
  roleInput.value    = '';
  dateInput.value    = '';
  statusInput.value  = 'Applied';
});

function updateStatus(index, newStatus) {
  apps[index].status = newStatus;
  save();
  render();
}

function updateNotes(index, text) {
  apps[index].notes = text;
  save();
}

function deleteApp(index) {
  apps.splice(index, 1);
  save();
  render();
}

function filterApps(status) {
  currentFilter = status;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === status);
  });
  render();
}

function exportCSV() {
  if (apps.length === 0) { alert('No applications to export!'); return; }

  const headers = ['Company', 'Role', 'Date', 'Status', 'Notes'];
  const rows = apps.map(a => [
    a.company, a.role, a.date, a.status,
    (a.notes || '').replace(/,/g, ' ')
  ]);

  const csv  = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = 'job-applications.csv';
  a.click();
  URL.revokeObjectURL(url);
}

render();