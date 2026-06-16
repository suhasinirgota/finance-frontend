const API = 'http://localhost:3000';

// Redirect if not logged in
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) {
    window.location.href = 'index.html';
}

// Set user name in navbar
document.getElementById('user-name').textContent = `Hi, ${user.name || 'User'} 👋`;

// Set today's date as default in form
document.getElementById('tx-date').valueAsDate = new Date();

let allTransactions = [];
let selectedType = 'income';

// ── API HELPER ──
const apiFetch = async (url, options = {}) => {
    const res = await fetch(`${API}${url}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            ...options.headers
        }
    });

    if (res.status === 401) {
        logout();
        return;
    }

    return res.json();
};

// ── LOGOUT ──
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// ── FORMAT CURRENCY ──
const formatAmount = (amount) => {
    return '₹' + Number(amount).toLocaleString('en-IN');
};

// ── FORMAT DATE ──
const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
    });
};

// ── LOAD SUMMARY ──
const loadSummary = async () => {
    const data = await apiFetch('/transactions/summary');
    if (!data) return;

    document.getElementById('total-income').textContent = formatAmount(data.totalIncome || 0);
    document.getElementById('total-expense').textContent = formatAmount(data.totalExpense || 0);

    const balance = (data.totalIncome || 0) - (data.totalExpense || 0);
    const balanceEl = document.getElementById('balance');
    balanceEl.textContent = formatAmount(balance);
    balanceEl.style.color = balance >= 0 ? 'var(--income)' : 'var(--expense)';
};

// ── LOAD TRANSACTIONS ──
const loadTransactions = async () => {
    const data = await apiFetch('/transactions');
    if (!data) return;

    allTransactions = data;
    renderTransactions(data);
};

// ── RENDER TRANSACTIONS ──
const renderTransactions = (transactions) => {
    const container = document.getElementById('transaction-list');

    if (transactions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div style="font-size:40px; margin-bottom:10px">📭</div>
                <p>No transactions yet</p>
            </div>`;
        return;
    }

    container.innerHTML = transactions.map(tx => `
        <div class="transaction-item">
            <div class="transaction-left">
                <div class="transaction-icon ${tx.type}">
                    ${tx.type === 'income' ? '💚' : '❤️'}
                </div>
                <div>
                    <div class="transaction-title">${tx.title}</div>
                    <div class="transaction-date">
                        ${tx.category ? tx.category.name + ' • ' : ''}${formatDate(tx.date)}
                    </div>
                </div>
            </div>
            <div class="transaction-amount ${tx.type}">
                ${tx.type === 'income' ? '+' : '-'}${formatAmount(tx.amount)}
            </div>
        </div>
    `).join('');
};

// ── FILTER TRANSACTIONS ──
const filterTransactions = (type, btn) => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (type === 'all') {
        renderTransactions(allTransactions);
    } else {
        renderTransactions(allTransactions.filter(tx => tx.type === type));
    }
};

// ── LOAD CATEGORIES ──
const loadCategories = async () => {
    const data = await apiFetch('/categories');
    if (!data) return;

    const select = document.getElementById('tx-category');
    select.innerHTML = '<option value="">Select category</option>';

    data.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.name;
        option.dataset.type = cat.type;
        select.appendChild(option);
    });
};

// ── SET TRANSACTION TYPE ──
const setType = (type) => {
    selectedType = type;

    document.getElementById('type-income').classList.toggle('active', type === 'income');
    document.getElementById('type-expense').classList.toggle('active', type === 'expense');

    // Filter category dropdown by type
    const options = document.querySelectorAll('#tx-category option');
    options.forEach(opt => {
        if (!opt.value) return; // skip placeholder
        opt.style.display = opt.dataset.type === type ? 'block' : 'none';
    });

    document.getElementById('tx-category').value = '';
};

// ── ADD TRANSACTION ──
const addTransaction = async () => {
    const title = document.getElementById('tx-title').value.trim();
    const amount = document.getElementById('tx-amount').value;
    const date = document.getElementById('tx-date').value;
    const categoryId = document.getElementById('tx-category').value;
    const note = document.getElementById('tx-note').value.trim();

    const errorEl = document.getElementById('add-error');
    const successEl = document.getElementById('add-success');

    errorEl.style.display = 'none';
    successEl.style.display = 'none';

    if (!title || !amount || !date) {
        errorEl.textContent = 'Title, amount and date are required';
        errorEl.style.display = 'block';
        return;
    }

    try {
        const body = { title, amount: Number(amount), type: selectedType, date, note };
        if (categoryId) body.categoryId = Number(categoryId);

        const data = await apiFetch('/transactions', {
            method: 'POST',
            body: JSON.stringify(body)
        });

        if (data.id) {
            successEl.textContent = 'Transaction added!';
            successEl.style.display = 'block';

            // Clear form
            document.getElementById('tx-title').value = '';
            document.getElementById('tx-amount').value = '';
            document.getElementById('tx-note').value = '';
            document.getElementById('tx-date').valueAsDate = new Date();

            // Reload data
            await loadTransactions();
            await loadSummary();

            setTimeout(() => { successEl.style.display = 'none'; }, 2000);
        } else {
            errorEl.textContent = data.message || 'Failed to add transaction';
            errorEl.style.display = 'block';
        }

    } catch (error) {
        errorEl.textContent = 'Something went wrong';
        errorEl.style.display = 'block';
    }
};

// ── INIT — load everything on page load ──
const init = async () => {
    await loadSummary();
    await loadTransactions();
    await loadCategories();
};

init();