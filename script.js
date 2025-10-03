// User authentication data - now stored in localStorage
let validUsers = JSON.parse(localStorage.getItem('financeTrackerUsers')) || [
    { username: 'user', password: 'password123', name: 'Demo User' },
    { username: 'admin', password: 'admin123', name: 'Administrator' }
];

// Initialize data (per-user transactions loaded on login)
let transactions = [];
let currentUser = null;
let isDarkMode = localStorage.getItem('darkMode') === 'true';

// DOM elements
const loginScreen = document.getElementById('login-screen');
const registerScreen = document.getElementById('register-screen');
const appScreen = document.getElementById('app-screen');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginSubmitBtn = document.getElementById('login-submit');
const registerSubmitBtn = document.getElementById('register-submit');
const loginError = document.getElementById('login-error');
const usernameError = document.getElementById('username-error');
const passwordError = document.getElementById('password-error');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const regUsernameInput = document.getElementById('reg-username');
const regNameInput = document.getElementById('reg-name');
const regPasswordInput = document.getElementById('reg-password');
const regConfirmPasswordInput = document.getElementById('reg-confirm-password');
const passwordStrength = document.getElementById('password-strength');
const togglePasswordBtn = document.getElementById('toggle-password');
const toggleRegPasswordBtn = document.getElementById('toggle-reg-password');
const toggleRegConfirmPasswordBtn = document.getElementById('toggle-reg-confirm-password');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const themeToggle = document.getElementById('theme-toggle');
const logoutBtn = document.getElementById('logout-btn');
const userAvatar = document.getElementById('user-avatar');
const usernameDisplay = document.getElementById('username-display');

const transactionForm = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');
const balanceAmount = document.getElementById('balance-amount');
const incomeAmount = document.getElementById('income-amount');
const expensesAmount = document.getElementById('expenses-amount');

// Chart instances
let categoryChart, incomeExpenseChart;

// Function to auto-fill demo credentials (used by JS listeners)
function fillCredentials(username, password) {
    if (!usernameInput || !passwordInput) return;
    usernameInput.value = username;
    passwordInput.value = password;
    if (loginError) loginError.style.display = 'none';
}

// Per-user transactions storage helpers
function getTransactionsKey() {
    const username = currentUser?.username || 'guest';
    return `transactions:${username}`;
}

function loadUserTransactions() {
    const key = getTransactionsKey();
    transactions = JSON.parse(localStorage.getItem(key)) || [];
}

function saveUserTransactions() {
    const key = getTransactionsKey();
    localStorage.setItem(key, JSON.stringify(transactions));
}

// Function to check password strength
function checkPasswordStrength(password) {
    let strength = 0;
    let feedback = "";
    
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;
    
    if (password.length === 0) {
        feedback = "";
    } else if (password.length < 6) {
        feedback = "Too short";
    } else if (strength < 2) {
        feedback = "Weak";
    } else if (strength < 4) {
        feedback = "Medium";
    } else {
        feedback = "Strong";
    }
    
    return { strength, feedback };
}

// Function to update password strength indicator
function updatePasswordStrength() {
    const password = regPasswordInput.value;
    const { strength, feedback } = checkPasswordStrength(password);
    
    passwordStrength.textContent = feedback;
    passwordStrength.className = "password-strength";
    
    if (feedback === "Weak") {
        passwordStrength.classList.add("strength-weak");
    } else if (feedback === "Medium") {
        passwordStrength.classList.add("strength-medium");
    } else if (feedback === "Strong") {
        passwordStrength.classList.add("strength-strong");
    }
}

// Initialize the app
function init() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            loadUserTransactions();
            showAppScreen();
        } catch (e) {
            console.error('Error parsing saved user:', e);
            localStorage.removeItem('currentUser');
            showLoginScreen();
        }
    } else {
        showLoginScreen();
    }
    
    // Set theme
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        document.body.classList.remove('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
    
    // Set today's date as default
    document.getElementById('date').valueAsDate = new Date();
    
    // Update valid users from localStorage
    validUsers = JSON.parse(localStorage.getItem('financeTrackerUsers')) || validUsers;
}

// Show login screen
function showLoginScreen() {
    loginScreen.style.display = 'flex';
    registerScreen.style.display = 'none';
    appScreen.style.display = 'none';
}

// Show register screen
function showRegisterScreen() {
    loginScreen.style.display = 'none';
    registerScreen.style.display = 'flex';
    appScreen.style.display = 'none';
}

// Show app screen
function showAppScreen() {
    loginScreen.style.display = 'none';
    registerScreen.style.display = 'none';
    appScreen.style.display = 'block';
    
    // Update user info
    if (currentUser) {
        userAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
        usernameDisplay.textContent = currentUser.name;
    }
    
    updateSummary();
    renderTransactionList();
    updateCharts();
}

// Update summary cards
function updateSummary() {
    const balance = transactions.reduce((total, transaction) => {
        return transaction.type === 'income' ? 
            total + transaction.amount : total - transaction.amount;
    }, 0);
    
    const income = transactions
        .filter(transaction => transaction.type === 'income')
        .reduce((total, transaction) => total + transaction.amount, 0);
        
    const expenses = transactions
        .filter(transaction => transaction.type === 'expense')
        .reduce((total, transaction) => total + transaction.amount, 0);
    
    balanceAmount.textContent = formatCurrency(balance);
    incomeAmount.textContent = formatCurrency(income);
    expensesAmount.textContent = formatCurrency(expenses);
}

// Render transaction list
function renderTransactionList() {
    if (transactions.length === 0) {
        transactionList.innerHTML = '<div class="no-data">No transactions yet. Add your first transaction!</div>';
        return;
    }
    
    // Sort transactions by date (newest first)
    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    transactionList.innerHTML = sortedTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-title">${escapeHtml(transaction.description)}</div>
                <div class="transaction-meta">
                    ${formatDate(transaction.date)} • ${formatCategory(transaction.category)}
                </div>
            </div>
            <div class="transaction-amount ${transaction.type}-amount">
                ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </div>
            <button class="delete-btn" aria-label="Delete transaction ${escapeHtml(transaction.description)} on ${formatDate(transaction.date)}" data-id="${transaction.id}">×</button>
        </div>
    `).join('');
    
    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            deleteTransaction(id);
        });
    });
}

// Add new transaction
function addTransaction(description, amount, type, category, date) {
    const transaction = {
        id: Date.now().toString(),
        description,
        amount: parseFloat(amount),
        type,
        category,
        date
    };
    
    transactions.push(transaction);
    saveUserTransactions();
    
    updateSummary();
    renderTransactionList();
    updateCharts();
}

// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    saveUserTransactions();
    
    updateSummary();
    renderTransactionList();
    updateCharts();
}

// Update charts
function updateCharts() {
    updateCategoryChart();
    updateIncomeExpenseChart();
}

// Update category chart
function updateCategoryChart() {
    const canvas = document.getElementById('category-chart');
    const emptyEl = document.getElementById('category-empty');
    const ctx = canvas.getContext('2d');
    
    // Calculate expenses by category
    const expensesByCategory = {};
    transactions
        .filter(t => t.type === 'expense')
        .forEach(transaction => {
            if (!expensesByCategory[transaction.category]) {
                expensesByCategory[transaction.category] = 0;
            }
            expensesByCategory[transaction.category] += transaction.amount;
        });
    
    const categories = Object.keys(expensesByCategory);
    const amounts = Object.values(expensesByCategory);
    
    // Destroy existing chart if it exists
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    if (categories.length === 0) {
        canvas.style.display = 'none';
        emptyEl.style.display = 'block';
        return;
    } else {
        canvas.style.display = 'block';
        emptyEl.style.display = 'none';
    }
    
    // Create new chart
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories.map(formatCategory),
            datasets: [{
                data: amounts,
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
                    '#9966FF', '#FF9F40', '#8AC926', '#1982C4'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Expenses by Category'
                }
            }
        }
    });
}

// Update income vs expense chart
function updateIncomeExpenseChart() {
    const canvas = document.getElementById('income-expense-chart');
    const emptyEl = document.getElementById('income-expense-empty');
    const ctx = canvas.getContext('2d');
    
    // Group transactions by month
    const monthlyData = {};
    transactions.forEach(transaction => {
        const date = new Date(transaction.date);
        const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = { income: 0, expense: 0 };
        }
        
        if (transaction.type === 'income') {
            monthlyData[monthYear].income += transaction.amount;
        } else {
            monthlyData[monthYear].expense += transaction.amount;
        }
    });
    
    const months = Object.keys(monthlyData).sort((a, b) => new Date(a + '-01') - new Date(b + '-01'));
    const incomeData = months.map(month => monthlyData[month].income);
    const expenseData = months.map(month => monthlyData[month].expense);
    
    // Format month labels
    const monthLabels = months.map(month => {
        const [year, monthNum] = month.split('-');
        return new Date(year, monthNum - 1).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short' 
        });
    });
    
    // Destroy existing chart if it exists
    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }
    
    if (months.length === 0) {
        canvas.style.display = 'none';
        emptyEl.style.display = 'block';
        return;
    } else {
        canvas.style.display = 'block';
        emptyEl.style.display = 'none';
    }
    
    // Create new chart
    incomeExpenseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthLabels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: '#4cc9f0'
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: '#f72585'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Income vs Expenses'
                }
            },
            scales: {
                x: {
                    stacked: false,
                },
                y: {
                    stacked: false,
                    beginAtZero: true
                }
            }
        }
    });
}

// Utility functions
const currencyFormatter = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' });
function formatCurrency(amount) {
    return currencyFormatter.format(Number(amount) || 0);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function formatCategory(category) {
    return category.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

function escapeHtml(s) {
    const el = document.createElement('div');
    el.textContent = String(s ?? '');
    return el.innerHTML;
}

// Event listeners
function withButtonState(btn, action) {
    if (!btn) return action();
    btn.classList.add('loading');
    const done = (success = false) => {
        btn.classList.remove('loading');
        if (success) {
            btn.classList.add('success');
            setTimeout(() => btn.classList.remove('success'), 800);
        }
    };
    return action(done);
}

if (loginForm) loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    withButtonState(loginSubmitBtn, (done) => {
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        // Simulate brief processing for animation smoothness
        setTimeout(() => {
            const user = validUsers.find(u => u.username === username && u.password === password);
            if (user) {
                currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                loadUserTransactions();
                if (loginError) loginError.style.display = 'none';
                done(true);
                showAppScreen();
            } else {
                if (loginError) loginError.style.display = 'block';
                loginForm.style.animation = 'shake 0.5s';
                setTimeout(() => { loginForm.style.animation = ''; }, 500);
                done(false);
            }
        }, 350);
    });
});

if (registerForm) registerForm.addEventListener('submit', function(e) {
    e.preventDefault();
    withButtonState(registerSubmitBtn, (done) => {
    const username = regUsernameInput.value.trim();
    const name = regNameInput.value.trim();
    const password = regPasswordInput.value;
    const confirmPassword = regConfirmPasswordInput.value;
    
    // Reset error messages
    if (usernameError) usernameError.style.display = 'none';
    if (passwordError) passwordError.style.display = 'none';
    
    // Check if username already exists
    const usernameExists = validUsers.some(user => user.username === username);
    if (usernameExists) {
        if (usernameError) usernameError.style.display = 'block';
        return done(false);
    }
    
    // Check if passwords match
    if (password !== confirmPassword) {
        if (passwordError) passwordError.style.display = 'block';
        return done(false);
    }
    
    // Check password strength
    const { strength } = checkPasswordStrength(password);
    if (strength < 2) {
        alert("Please choose a stronger password. It should be at least 6 characters long with a mix of letters and numbers.");
        return done(false);
    }
    
    // Create new user
    const newUser = { username, password, name };
    validUsers.push(newUser);
    localStorage.setItem('financeTrackerUsers', JSON.stringify(validUsers));
    
    // Auto-login the new user
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    loadUserTransactions();
    done(true);
    showAppScreen();
    });
});

if (showRegisterBtn) showRegisterBtn.addEventListener('click', showRegisterScreen);
if (showLoginBtn) showLoginBtn.addEventListener('click', showLoginScreen);

if (togglePasswordBtn) togglePasswordBtn.addEventListener('click', function() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
});

if (toggleRegPasswordBtn) toggleRegPasswordBtn.addEventListener('click', function() {
    const type = regPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    regPasswordInput.setAttribute('type', type);
    this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
});

if (toggleRegConfirmPasswordBtn) toggleRegConfirmPasswordBtn.addEventListener('click', function() {
    const type = regConfirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    regConfirmPasswordInput.setAttribute('type', type);
    this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
});

// Update password strength in real-time
if (regPasswordInput) regPasswordInput.addEventListener('input', updatePasswordStrength);

// Replace inline demo account handlers with JS
document.querySelectorAll('.demo-account').forEach(el => {
    el.addEventListener('click', () => {
        const u = el.getAttribute('data-username');
        const p = el.getAttribute('data-password');
        fillCredentials(u, p);
    });
});

if (themeToggle) themeToggle.addEventListener('click', function() {
    isDarkMode = !isDarkMode;
    localStorage.setItem('darkMode', isDarkMode);
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        this.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        document.body.classList.remove('dark-mode');
        this.innerHTML = '<i class="fas fa-moon"></i>';
    }
});

if (logoutBtn) logoutBtn.addEventListener('click', function() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    transactions = [];
    showLoginScreen();
    
    // Clear form fields
    if (usernameInput) usernameInput.value = '';
    if (passwordInput) passwordInput.value = '';
});

if (transactionForm) transactionForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const description = document.getElementById('description').value;
    const amount = document.getElementById('amount').value;
    const type = document.querySelector('input[name="type"]:checked').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    
    addTransaction(description, amount, type, category, date);
    
    // Reset form
    transactionForm.reset();
    document.getElementById('date').valueAsDate = new Date();
});

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
