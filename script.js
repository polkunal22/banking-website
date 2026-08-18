const transactions = [
  { date: '15/08/2026', description: 'Electricity Bill', category: 'Utilities', type: 'Debit', amount: 2500, status: 'Success' },
  { date: '14/08/2026', description: 'Salary Credit', category: 'Income', type: 'Credit', amount: 25000, status: 'Success' },
  { date: '12/08/2026', description: 'Online Shopping', category: 'Shopping', type: 'Debit', amount: 1200, status: 'Success' }
];
let balance = 124850.60;
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);
const authScreen = document.getElementById('authScreen');
const appScreen = document.getElementById('appScreen');
const toast = document.getElementById('toast');

function showToast(message) {
  toast.textContent = message; toast.classList.add('show');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 2800);
}
document.querySelectorAll('[data-auth]').forEach(button => button.addEventListener('click', () => {
  document.getElementById('loginForm').classList.toggle('hidden', button.dataset.auth !== 'login');
  document.getElementById('registerForm').classList.toggle('hidden', button.dataset.auth !== 'register');
}));
document.querySelectorAll('[data-toggle-password]').forEach(button => button.addEventListener('click', () => {
  const input = document.getElementById(button.dataset.togglePassword);
  input.type = input.type === 'password' ? 'text' : 'password';
}));
document.getElementById('loginForm').addEventListener('submit', event => {
  event.preventDefault(); authScreen.classList.add('hidden'); appScreen.classList.remove('hidden'); showToast('Welcome back, Arjun!');
});
document.getElementById('registerForm').addEventListener('submit', event => {
  event.preventDefault(); const password = document.getElementById('newPassword').value;
  if (password !== document.getElementById('confirmPassword').value) return showToast('Passwords do not match.');
  if (password.length < 8) return showToast('Password must contain at least 8 characters.');
  showToast('Account created! You can now sign in.'); document.querySelector('[data-auth="login"]').click();
});
function openPage(pageName) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.getElementById(`${pageName}Page`).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.page === pageName));
  document.getElementById('sidebar').classList.remove('open'); window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => openPage(button.dataset.page)));
document.querySelectorAll('[data-toast]').forEach(button => button.addEventListener('click', () => showToast(button.dataset.toast)));
document.getElementById('menuButton').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
document.getElementById('logoutButton').addEventListener('click', () => { appScreen.classList.add('hidden'); authScreen.classList.remove('hidden'); showToast('You have been logged out securely.'); });
document.getElementById('currentDate').textContent = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase();

function renderTransactions(query = '', filter = 'all') {
  const rows = transactions.filter(t => (filter === 'all' || t.type === filter) && t.description.toLowerCase().includes(query.toLowerCase()));
  document.getElementById('transactionTable').innerHTML = rows.map(t => `<tr><td>${t.date}</td><td><strong>${t.description}</strong></td><td class="type-${t.type.toLowerCase()}">${t.type}</td><td>${t.type === 'Credit' ? '+' : '−'}${money(t.amount)}</td><td><span class="status">${t.status}</span></td></tr>`).join('') || '<tr><td colspan="5">No matching transactions found.</td></tr>';
  document.getElementById('recentTransactions').innerHTML = `<div class="transaction-list">${transactions.slice(0, 3).map(t => `<div class="transaction-row"><span class="transaction-icon ${t.type === 'Credit' ? 'green-bg' : 'coral-bg'}">${t.type === 'Credit' ? '↓' : '↑'}</span><div><strong>${t.description}</strong><small>${t.category}</small></div><span>${t.date}</span><em class="${t.type.toLowerCase()}">${t.type === 'Credit' ? '+' : '−'}${money(t.amount)}</em></div>`).join('')}</div>`;
}
renderTransactions();
const transactionSearch = document.getElementById('transactionSearch');
const transactionFilter = document.getElementById('transactionFilter');
function applyFilters() { renderTransactions(transactionSearch.value, transactionFilter.value); }
transactionSearch.addEventListener('input', applyFilters); transactionFilter.addEventListener('change', applyFilters);
document.getElementById('globalSearch').addEventListener('keydown', event => { if (event.key === 'Enter') { openPage('transactions'); transactionSearch.value = event.target.value; applyFilters(); } });
document.getElementById('transferForm').addEventListener('submit', event => {
  event.preventDefault(); const account = document.getElementById('beneficiaryAccount').value; const confirm = document.getElementById('confirmAccount').value; const amount = Number(document.getElementById('amount').value);
  if (account !== confirm) return showToast('The account numbers do not match.');
  if (amount > balance) return showToast('Insufficient available balance.');
  balance -= amount; transactions.unshift({ date: new Date().toLocaleDateString('en-GB'), description: `Transfer to ${document.getElementById('beneficiary').value}`, category: 'Bank transfer', type: 'Debit', amount, status: 'Success' });
  const formatted = money(balance); document.getElementById('balanceDisplay').innerHTML = `${formatted.slice(0, -3)}<span>${formatted.slice(-3)}</span>`;
  document.getElementById('availableTransferBalance').textContent = formatted; renderTransactions(); event.target.reset(); showToast(`Transfer of ${money(amount)} completed successfully.`); setTimeout(() => openPage('transactions'), 900);
});
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => showToast(button.dataset.action === 'deposit' ? 'Cash deposits are available at your nearest Northstar branch.' : 'Use the ATM locator in our mobile app to withdraw cash.')));
document.getElementById('editProfile').addEventListener('click', () => { document.querySelectorAll('#profileForm input').forEach(i => i.disabled = false); document.getElementById('saveProfile').classList.remove('hidden'); showToast('You can now edit your profile.'); });
document.getElementById('profileForm').addEventListener('submit', event => { event.preventDefault(); document.querySelectorAll('#profileForm input').forEach(i => i.disabled = true); document.getElementById('saveProfile').classList.add('hidden'); showToast('Profile updated successfully.'); });
document.getElementById('downloadCsv').addEventListener('click', () => {
  const csv = ['Date,Description,Transaction Type,Amount,Status', ...transactions.map(t => `${t.date},"${t.description}",${t.type},${t.amount},${t.status}`)].join('\n');
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'northstar-transactions.csv'; link.click(); URL.revokeObjectURL(link.href); showToast('Statement downloaded.');
});
