/**
 * APEX NATIONAL BANK — CORE WEB APPLICATION ENGINE
 * Features:
 * - Persistent Client-Side Storage (LocalStorage) with Initial Seed Data
 * - Customer Online Banking (Deposit, Withdraw, Statements, Login History)
 * - Executive Bank Manager Suite (Analytics, Directory with Masked PINs, Ledger, Audit)
 * - Toast Notifications & Responsive Tab Switching
 */

// =============================================================================
// 1. LOCAL DATABASE & STATE ENGINE
// =============================================================================
const ApexDB = {
  getAccounts() {
    const data = localStorage.getItem('apex_accounts');
    if (!data) {
      const initialAccounts = [
        {
          account_number: "100001",
          name: "John Doe",
          phone: "9876543210",
          pin: "1234",
          balance: 2450.00,
          created_at: "2026-08-10 10:15:00"
        },
        {
          account_number: "100002",
          name: "Sarah Jenkins",
          phone: "9123456780",
          pin: "5678",
          balance: 5800.50,
          created_at: "2026-08-11 14:30:00"
        },
        {
          account_number: "100003",
          name: "Alex Rivera",
          phone: "9887766554",
          pin: "4321",
          balance: 85.00,
          created_at: "2026-08-12 09:45:00"
        }
      ];
      localStorage.setItem('apex_accounts', JSON.stringify(initialAccounts));
      return initialAccounts;
    }
    return JSON.parse(data);
  },

  saveAccounts(accounts) {
    localStorage.setItem('apex_accounts', JSON.stringify(accounts));
  },

  getTransactions() {
    const data = localStorage.getItem('apex_transactions');
    if (!data) {
      const initialTx = [
        { id: 1, account_number: "100001", type: "Initial Deposit", amount: 1000.00, balance_after: 1000.00, timestamp: "2026-08-10 10:15:00" },
        { id: 2, account_number: "100001", type: "Deposit", amount: 1500.00, balance_after: 2500.00, timestamp: "2026-08-11 11:20:00" },
        { id: 3, account_number: "100001", type: "Withdrawal", amount: 50.00, balance_after: 2450.00, timestamp: "2026-08-12 16:45:00" },
        { id: 4, account_number: "100002", type: "Initial Deposit", amount: 5800.50, balance_after: 5800.50, timestamp: "2026-08-11 14:30:00" },
        { id: 5, account_number: "100003", type: "Initial Deposit", amount: 85.00, balance_after: 85.00, timestamp: "2026-08-12 09:45:00" }
      ];
      localStorage.setItem('apex_transactions', JSON.stringify(initialTx));
      return initialTx;
    }
    return JSON.parse(data);
  },

  saveTransactions(txs) {
    localStorage.setItem('apex_transactions', JSON.stringify(txs));
  },

  getLoginLogs() {
    const data = localStorage.getItem('apex_login_logs');
    if (!data) {
      const initialLogs = [
        { id: 1, user_identifier: "admin", user_name: "Chief Branch Manager", role: "Bank Manager", status: "SUCCESS", failure_reason: "Executive Access Granted", timestamp: "2026-08-13 18:45:10" },
        { id: 2, user_identifier: "100001", user_name: "John Doe", role: "Customer", status: "SUCCESS", failure_reason: "Authentication Verified", timestamp: "2026-08-13 18:50:22" },
        { id: 3, user_identifier: "100001", user_name: "John Doe", role: "Customer", status: "FAILED", failure_reason: "Incorrect 4-digit PIN", timestamp: "2026-08-13 18:49:50" }
      ];
      localStorage.setItem('apex_login_logs', JSON.stringify(initialLogs));
      return initialLogs;
    }
    return JSON.parse(data);
  },

  saveLoginLogs(logs) {
    localStorage.setItem('apex_login_logs', JSON.stringify(logs));
  },

  logAttempt(user_identifier, user_name, role, status, reason = "") {
    const logs = this.getLoginLogs();
    const newLog = {
      id: logs.length + 1,
      user_identifier,
      user_name,
      role,
      status,
      failure_reason: reason || (status === 'SUCCESS' ? 'Authentication Verified' : 'Authentication Failed'),
      timestamp: formatNow()
    };
    logs.unshift(newLog);
    this.saveLoginLogs(logs);
  }
};

// Application State
let currentUser = null;
let currentAdmin = null;

// =============================================================================
// 2. HELPER UTILITIES
// =============================================================================
function formatNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 250);
  }, 3500);
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (input) {
    input.type = input.type === 'password' ? 'text' : 'password';
  }
}

function showModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.add('active');
}

function closeModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove('active');
}

function setPreset(inputId, amount) {
  const inp = document.getElementById(inputId);
  if (inp) inp.value = amount;
}

// =============================================================================
// 3. TAB & VIEW CONTROLLER
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Auth Tab Switchers
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  // Manager Sub-Nav Switchers
  document.querySelectorAll('.sub-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sub-nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.mgr-tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.mgrtab);
      if (target) target.classList.add('active');
    });
  });

  // Event Listeners for Forms
  setupAuthForms();
  setupCustomerOps();
  setupManagerOps();

  // Logout Button
  document.getElementById('btnLogout').addEventListener('click', handleLogout);
});

function showView(viewId) {
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  const target = document.getElementById(viewId);
  if (target) target.classList.add('active');

  const navUserBox = document.getElementById('navUserBox');
  const navSubtitle = document.getElementById('navSubtitle');

  if (viewId === 'viewAuth') {
    navUserBox.style.display = 'none';
    navSubtitle.innerText = 'Executive Banking System';
  } else if (viewId === 'viewManager') {
    navUserBox.style.display = 'flex';
    document.getElementById('navUserBadge').innerText = `👑 ${currentAdmin.name}`;
    navSubtitle.innerText = 'Executive Manager Portal';
    refreshManagerView();
  } else if (viewId === 'viewCustomer') {
    navUserBox.style.display = 'flex';
    document.getElementById('navUserBadge').innerText = `👤 ${currentUser.name}`;
    navSubtitle.innerText = 'Customer Online Banking';
    refreshCustomerView();
  }
}

function handleLogout() {
  if (confirm('Are you sure you want to log out of your session?')) {
    currentUser = null;
    currentAdmin = null;
    showView('viewAuth');
    showToast('Logged out successfully.', 'info');
  }
}

function switchToCustomerLogin() {
  showView('viewAuth');
  const custTabBtn = document.querySelector('[data-tab="tabCustomer"]');
  if (custTabBtn) custTabBtn.click();
}

// =============================================================================
// 4. AUTHENTICATION (LOGIN & REGISTRATION)
// =============================================================================
function setupAuthForms() {
  // Manager Login Form
  document.getElementById('formManagerLogin').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('mgrUsername').value.trim();
    const p = document.getElementById('mgrPassword').value.trim();

    if (u === 'admin' && p === 'admin123') {
      currentAdmin = { username: 'admin', name: 'Chief Branch Manager', role: 'Senior Executive Manager' };
      ApexDB.logAttempt('admin', currentAdmin.name, 'Bank Manager', 'SUCCESS', 'Executive Access Granted');
      showToast(`Welcome, ${currentAdmin.name}!`, 'success');
      showView('viewManager');
    } else {
      ApexDB.logAttempt(u || 'Unknown', 'Unknown', 'Bank Manager', 'FAILED', 'Incorrect password');
      showToast('Invalid Manager credentials. Check username/password.', 'error');
    }
  });

  // Customer Login Form
  document.getElementById('formCustomerLogin').addEventListener('submit', (e) => {
    e.preventDefault();
    const acc = document.getElementById('custAccNum').value.trim();
    const pin = document.getElementById('custPin').value.trim();

    const accounts = ApexDB.getAccounts();
    const user = accounts.find(a => a.account_number === acc);

    if (!user) {
      ApexDB.logAttempt(acc, 'Unknown', 'Customer', 'FAILED', 'Account number not found');
      showToast('Account number not found. Please verify or register.', 'error');
      return;
    }

    if (user.pin !== pin) {
      ApexDB.logAttempt(acc, user.name, 'Customer', 'FAILED', 'Incorrect 4-digit PIN');
      showToast('Incorrect 4-digit Security PIN.', 'error');
      return;
    }

    currentUser = user;
    ApexDB.logAttempt(acc, user.name, 'Customer', 'SUCCESS', 'Authentication Verified');
    showToast(`Welcome back, ${user.name}!`, 'success');
    showView('viewCustomer');
  });

  // Customer Registration Form
  document.getElementById('formRegister').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const pin = document.getElementById('regPin').value.trim();
    const deposit = parseFloat(document.getElementById('regDeposit').value) || 0;

    if (!name || !phone || !pin) {
      showToast('Please fill out all required fields.', 'error');
      return;
    }

    if (!/^\d{4}$/.test(pin)) {
      showToast('PIN must be exactly 4 numeric digits.', 'error');
      return;
    }

    if (deposit < 0) {
      showToast('Initial deposit cannot be negative.', 'error');
      return;
    }

    const accounts = ApexDB.getAccounts();
    const accNum = String(Math.floor(100000 + Math.random() * 900000));
    const now = formatNow();

    const newAcc = {
      account_number: accNum,
      name,
      phone,
      pin,
      balance: deposit,
      created_at: now
    };

    accounts.push(newAcc);
    ApexDB.saveAccounts(accounts);

    if (deposit > 0) {
      const txs = ApexDB.getTransactions();
      txs.unshift({
        id: txs.length + 1,
        account_number: accNum,
        type: "Initial Deposit",
        amount: deposit,
        balance_after: deposit,
        timestamp: now
      });
      ApexDB.saveTransactions(txs);
    }

    showToast(`Account #${accNum} created successfully! (PIN is protected)`, 'success');
    document.getElementById('custAccNum').value = accNum;
    document.getElementById('formRegister').reset();
    
    // Switch to Customer Login tab
    const custTabBtn = document.querySelector('[data-tab="tabCustomer"]');
    if (custTabBtn) custTabBtn.click();
  });

  // Find Account by Mobile Form
  const formFind = document.getElementById('formFindAccount');
  if (formFind) {
    formFind.addEventListener('submit', (e) => {
      e.preventDefault();
      const phoneInput = document.getElementById('findPhoneInput').value.trim();
      const accounts = ApexDB.getAccounts();
      const matched = accounts.filter(a => a.phone === phoneInput || a.phone.includes(phoneInput));
      const resBox = document.getElementById('findAccountResult');

      if (matched.length === 0) {
        resBox.style.display = 'block';
        resBox.style.background = '#fef2f2';
        resBox.style.borderColor = '#fecaca';
        resBox.style.color = '#dc2626';
        resBox.innerHTML = `❌ No bank account found matching mobile number <strong>${phoneInput}</strong>. Please check your number or register a new account.`;
      } else {
        resBox.style.display = 'block';
        resBox.style.background = '#ecfdf5';
        resBox.style.borderColor = '#a7f3d0';
        resBox.style.color = '#065f46';
        let html = `<strong>✅ Found ${matched.length} Account(s):</strong><ul style="margin-top:0.4rem; padding-left:1.2rem;">`;
        matched.forEach(m => {
          html += `<li><strong>Account No:</strong> <span style="font-size:1.05rem; color:#059669; font-weight:800;">${m.account_number}</span> (Holder: ${m.name}) <button type="button" class="btn btn-sm btn-emerald" style="padding:2px 8px; margin-left:8px;" onclick="selectFoundAccount('${m.account_number}')">Use This Account</button></li>`;
        });
        html += `</ul>`;
        resBox.innerHTML = html;
      }
    });
  }
}

function selectFoundAccount(accNum) {
  document.getElementById('custAccNum').value = accNum;
  closeModal('modalFindAccount');
  showToast(`Account #${accNum} filled into login form!`, 'success');
}

// =============================================================================
// 5. CUSTOMER PORTAL LOGIC (DEPOSITS, WITHDRAWALS, STATEMENTS)
// =============================================================================
function setupCustomerOps() {
  // Deposit Form
  document.getElementById('formCustDeposit').addEventListener('submit', (e) => {
    e.preventDefault();
    const amt = parseFloat(document.getElementById('custDepositAmt').value);
    if (!amt || amt <= 0) {
      showToast('Please enter a valid deposit amount > $0.00.', 'error');
      return;
    }

    const accounts = ApexDB.getAccounts();
    const acc = accounts.find(a => a.account_number === currentUser.account_number);
    if (!acc) return;

    acc.balance = Math.round((acc.balance + amt) * 100) / 100;
    currentUser.balance = acc.balance;
    ApexDB.saveAccounts(accounts);

    const txs = ApexDB.getTransactions();
    txs.unshift({
      id: txs.length + 1,
      account_number: acc.account_number,
      type: "Deposit",
      amount: amt,
      balance_after: acc.balance,
      timestamp: formatNow()
    });
    ApexDB.saveTransactions(txs);

    document.getElementById('formCustDeposit').reset();
    refreshCustomerView();
    showToast(`Successfully deposited ${formatCurrency(amt)}!`, 'success');
  });

  // Withdraw Form
  document.getElementById('formCustWithdraw').addEventListener('submit', (e) => {
    e.preventDefault();
    const amt = parseFloat(document.getElementById('custWithdrawAmt').value);
    if (!amt || amt <= 0) {
      showToast('Please enter a valid withdrawal amount > $0.00.', 'error');
      return;
    }

    const accounts = ApexDB.getAccounts();
    const acc = accounts.find(a => a.account_number === currentUser.account_number);
    if (!acc) return;

    if (amt > acc.balance) {
      showToast(`Insufficient funds! Available: ${formatCurrency(acc.balance)}`, 'error');
      return;
    }

    acc.balance = Math.round((acc.balance - amt) * 100) / 100;
    currentUser.balance = acc.balance;
    ApexDB.saveAccounts(accounts);

    const txs = ApexDB.getTransactions();
    txs.unshift({
      id: txs.length + 1,
      account_number: acc.account_number,
      type: "Withdrawal",
      amount: amt,
      balance_after: acc.balance,
      timestamp: formatNow()
    });
    ApexDB.saveTransactions(txs);

    document.getElementById('formCustWithdraw').reset();
    refreshCustomerView();
    showToast(`Successfully withdrew ${formatCurrency(amt)}!`, 'success');
  });
}

function refreshCustomerView() {
  if (!currentUser) return;
  const accounts = ApexDB.getAccounts();
  const acc = accounts.find(a => a.account_number === currentUser.account_number);
  if (acc) currentUser = acc;

  document.getElementById('custHeroBalance').innerText = formatCurrency(currentUser.balance);
  document.getElementById('custHeroAccNum').innerText = `Account No: ${currentUser.account_number}`;
  document.getElementById('custHeroPhone').innerText = `Registered Phone: ${currentUser.phone}`;
  document.getElementById('custHeroDate').innerText = `Member Since: ${currentUser.created_at.split(' ')[0]}`;

  // Last Login
  const logs = ApexDB.getLoginLogs().filter(l => l.user_identifier === currentUser.account_number && l.status === 'SUCCESS');
  const lastLogin = logs.length > 1 ? logs[1].timestamp : logs[0]?.timestamp || "Current Session";
  document.getElementById('custHeroLastLogin').innerText = `🔐 Last Login: ${lastLogin}`;

  // Statement Table
  const tbody = document.getElementById('custStatementTableBody');
  tbody.innerHTML = '';
  const txs = ApexDB.getTransactions().filter(t => t.account_number === currentUser.account_number);

  if (txs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-muted" style="text-align: center;">No transactions found.</td></tr>`;
    return;
  }

  txs.forEach(t => {
    const isDeposit = t.type.includes('Deposit');
    const badgeClass = isDeposit ? 'badge-deposit' : 'badge-withdrawal';
    const sign = isDeposit ? '+' : '-';
    tbody.innerHTML += `
      <tr>
        <td>${t.timestamp}</td>
        <td><span class="badge ${badgeClass}">${t.type}</span></td>
        <td style="font-weight: 600; color: ${isDeposit ? 'var(--success-emerald)' : 'var(--danger-crimson)'}">${sign}${formatCurrency(t.amount)}</td>
        <td style="font-weight: 600;">${formatCurrency(t.balance_after)}</td>
      </tr>
    `;
  });

  // Customer Security Modal Table
  const secTbody = document.getElementById('custSecurityTableBody');
  secTbody.innerHTML = '';
  const myLogs = ApexDB.getLoginLogs().filter(l => l.user_identifier === currentUser.account_number);
  myLogs.forEach(l => {
    const isSuccess = l.status === 'SUCCESS';
    secTbody.innerHTML += `
      <tr>
        <td>${l.timestamp}</td>
        <td><span class="badge ${isSuccess ? 'badge-success' : 'badge-failed'}">${l.status}</span></td>
        <td>${l.failure_reason}</td>
      </tr>
    `;
  });
}

// =============================================================================
// 6. EXECUTIVE BANK MANAGER SUITE LOGIC
// =============================================================================
function setupManagerOps() {
  // Manager Open Account Modal Form
  document.getElementById('formMgrCreate').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('mgrCreateName').value.trim();
    const phone = document.getElementById('mgrCreatePhone').value.trim();
    const pin = document.getElementById('mgrCreatePin').value.trim();
    const deposit = parseFloat(document.getElementById('mgrCreateDeposit').value) || 0;

    const accounts = ApexDB.getAccounts();
    const accNum = String(Math.floor(100000 + Math.random() * 900000));
    const now = formatNow();

    accounts.push({ account_number: accNum, name, phone, pin, balance: deposit, created_at: now });
    ApexDB.saveAccounts(accounts);

    if (deposit > 0) {
      const txs = ApexDB.getTransactions();
      txs.unshift({ id: txs.length + 1, account_number: accNum, type: "Initial Deposit", amount: deposit, balance_after: deposit, timestamp: now });
      ApexDB.saveTransactions(txs);
    }

    closeModal('modalManagerCreateAcc');
    document.getElementById('formMgrCreate').reset();
    refreshManagerView();
    showToast(`Customer account #${accNum} created successfully! (PIN is protected)`, 'success');
  });

  // Manager Edit Account Modal Form
  document.getElementById('formEditAcc').addEventListener('submit', (e) => {
    e.preventDefault();
    const accNum = document.getElementById('editAccNum').value;
    const name = document.getElementById('editName').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    const newPin = document.getElementById('editPin').value.trim();

    const accounts = ApexDB.getAccounts();
    const acc = accounts.find(a => a.account_number === accNum);
    if (!acc) return;

    acc.name = name;
    acc.phone = phone;
    if (newPin) {
      if (!/^\d{4}$/.test(newPin)) {
        showToast('PIN must be exactly 4 digits.', 'error');
        return;
      }
      acc.pin = newPin;
    }

    ApexDB.saveAccounts(accounts);
    closeModal('modalEditAcc');
    refreshManagerView();
    showToast(`Account #${accNum} profile updated successfully!`, 'success');
  });

  // Manager Cashier Modal Form
  document.getElementById('formCashier').addEventListener('submit', (e) => {
    e.preventDefault();
    const accNum = document.getElementById('cashierAccNum').value;
    const type = document.getElementById('cashierType').value;
    const amt = parseFloat(document.getElementById('cashierAmount').value);

    if (!amt || amt <= 0) {
      showToast('Please enter a valid amount.', 'error');
      return;
    }

    const accounts = ApexDB.getAccounts();
    const acc = accounts.find(a => a.account_number === accNum);
    if (!acc) return;

    if (type === 'Withdrawal' && amt > acc.balance) {
      showToast(`Insufficient balance! Current balance is ${formatCurrency(acc.balance)}`, 'error');
      return;
    }

    acc.balance = type === 'Deposit' ? Math.round((acc.balance + amt) * 100) / 100 : Math.round((acc.balance - amt) * 100) / 100;
    ApexDB.saveAccounts(accounts);

    const txs = ApexDB.getTransactions();
    txs.unshift({
      id: txs.length + 1,
      account_number: accNum,
      type: `Manager ${type}`,
      amount: amt,
      balance_after: acc.balance,
      timestamp: formatNow()
    });
    ApexDB.saveTransactions(txs);

    closeModal('modalCashier');
    document.getElementById('formCashier').reset();
    refreshManagerView();
    showToast(`Manager ${type} of ${formatCurrency(amt)} executed successfully!`, 'success');
  });
}

function refreshManagerView() {
  const accounts = ApexDB.getAccounts();
  const txs = ApexDB.getTransactions();
  const logs = ApexDB.getLoginLogs();

  // 1. KPI Calculations
  const totalVault = accounts.reduce((sum, a) => sum + a.balance, 0);
  const avgBalance = accounts.length > 0 ? totalVault / accounts.length : 0;
  const totalInflows = txs.filter(t => t.type.includes('Deposit')).reduce((sum, t) => sum + t.amount, 0);
  const totalOutflows = txs.filter(t => t.type.includes('Withdrawal')).reduce((sum, t) => sum + t.amount, 0);
  const successfulLogins = logs.filter(l => l.status === 'SUCCESS').length;
  const failedLogins = logs.filter(l => l.status === 'FAILED').length;

  document.getElementById('kpiVaultReserves').innerText = formatCurrency(totalVault);
  document.getElementById('kpiAvgBalance').innerText = `Avg per account: ${formatCurrency(avgBalance)}`;
  document.getElementById('kpiTotalAccounts').innerText = `${accounts.length} Accounts`;
  document.getElementById('kpiTotalTx').innerText = `Total Bank Transactions: ${txs.length}`;
  document.getElementById('kpiTotalInflow').innerText = `+${formatCurrency(totalInflows)}`;
  document.getElementById('kpiLogins').innerText = `Successful Logins: ${successfulLogins}`;
  document.getElementById('kpiTotalOutflow').innerText = `-${formatCurrency(totalOutflows)}`;
  document.getElementById('kpiFailedLogins').innerText = `Security Alerts: ${failedLogins} failed`;

  // 2. Feed Table
  const feedBody = document.getElementById('feedTableBody');
  feedBody.innerHTML = '';
  txs.slice(0, 10).forEach(t => {
    const acc = accounts.find(a => a.account_number === t.account_number);
    const isDeposit = t.type.includes('Deposit');
    feedBody.innerHTML += `
      <tr>
        <td>${t.timestamp}</td>
        <td><strong>#${t.account_number}</strong></td>
        <td>${acc ? acc.name : 'Deleted Account'}</td>
        <td><span class="badge ${isDeposit ? 'badge-deposit' : 'badge-withdrawal'}">${t.type}</span></td>
        <td style="font-weight: 600; color: ${isDeposit ? 'var(--success-emerald)' : 'var(--danger-crimson)'}">${formatCurrency(t.amount)}</td>
      </tr>
    `;
  });

  // 3. Load Directory, Ledger, and Security
  renderDirectoryTable(accounts);
  renderLedgerTable(txs, accounts);
  renderSecurityTable(logs);
}

// Render Directory with MASKED PINs
function renderDirectoryTable(accounts) {
  const dirBody = document.getElementById('directoryTableBody');
  dirBody.innerHTML = '';
  const txs = ApexDB.getTransactions();

  if (accounts.length === 0) {
    dirBody.innerHTML = `<tr><td colspan="10" class="text-muted" style="text-align:center;">No accounts matched filter.</td></tr>`;
    return;
  }

  accounts.forEach(a => {
    const accTxs = txs.filter(t => t.account_number === a.account_number);
    const totalDep = accTxs.filter(t => t.type.includes('Deposit')).reduce((sum, t) => sum + t.amount, 0);
    const totalWth = accTxs.filter(t => t.type.includes('Withdrawal')).reduce((sum, t) => sum + t.amount, 0);

    dirBody.innerHTML += `
      <tr>
        <td><strong>#${a.account_number}</strong></td>
        <td>${a.name}</td>
        <td>${a.phone}</td>
        <td><span class="badge badge-protected">•••• (Protected)</span></td>
        <td style="font-weight: 700; color: var(--success-emerald);">${formatCurrency(a.balance)}</td>
        <td>${formatCurrency(totalDep)}</td>
        <td>${formatCurrency(totalWth)}</td>
        <td><span class="badge">${accTxs.length} txs</span></td>
        <td>${a.created_at.split(' ')[0]}</td>
        <td>
          <div class="action-btn-group">
            <button class="btn btn-sm btn-slate" onclick="openDossierModal('${a.account_number}')" title="View Dossier">📜</button>
            <button class="btn btn-sm btn-primary" onclick="openEditModal('${a.account_number}')" title="Edit Info / Reset PIN">✏️</button>
            <button class="btn btn-sm btn-emerald" onclick="openCashierModal('${a.account_number}')" title="Cashier Ops">💵</button>
            <button class="btn btn-sm btn-crimson" onclick="deleteCustomerAccount('${a.account_number}')" title="Close Account">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  });
}

function filterDirectory() {
  const q = document.getElementById('dirSearchInput').value.toLowerCase().trim();
  const accounts = ApexDB.getAccounts().filter(a =>
    a.name.toLowerCase().includes(q) || a.account_number.includes(q) || a.phone.includes(q)
  );
  renderDirectoryTable(accounts);
}

function resetDirectoryFilter() {
  document.getElementById('dirSearchInput').value = '';
  renderDirectoryTable(ApexDB.getAccounts());
}

function setDirectoryPill(btn, filterType) {
  document.querySelectorAll('.pill-btn').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');

  let accounts = ApexDB.getAccounts();
  if (filterType === 'high') {
    accounts = accounts.filter(a => a.balance >= 1000);
  } else if (filterType === 'low') {
    accounts = accounts.filter(a => a.balance < 100);
  }
  renderDirectoryTable(accounts);
}

function openDossierModal(accNum) {
  const acc = ApexDB.getAccounts().find(a => a.account_number === accNum);
  if (!acc) return;

  document.getElementById('dossierTitle').innerText = `👤 Customer Dossier: ${acc.name}`;
  document.getElementById('dossierInfoBox').innerHTML = `
    <strong>Account Number:</strong> #${acc.account_number} &nbsp;|&nbsp; 
    <strong>Phone:</strong> ${acc.phone} &nbsp;|&nbsp; 
    <strong>Security PIN:</strong> •••• (Protected) &nbsp;|&nbsp; 
    <strong>Balance:</strong> <span style="color:var(--success-emerald); font-weight:bold;">${formatCurrency(acc.balance)}</span><br/>
    <strong>Registered:</strong> ${acc.created_at}
  `;

  const tbody = document.getElementById('dossierTableBody');
  tbody.innerHTML = '';
  const txs = ApexDB.getTransactions().filter(t => t.account_number === accNum);

  if (txs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-muted" style="text-align: center;">No transactions recorded.</td></tr>`;
  } else {
    txs.forEach(t => {
      const isDeposit = t.type.includes('Deposit');
      tbody.innerHTML += `
        <tr>
          <td>${t.timestamp}</td>
          <td><span class="badge ${isDeposit ? 'badge-deposit' : 'badge-withdrawal'}">${t.type}</span></td>
          <td style="font-weight: 600; color: ${isDeposit ? 'var(--success-emerald)' : 'var(--danger-crimson)'}">${formatCurrency(t.amount)}</td>
          <td>${formatCurrency(t.balance_after)}</td>
        </tr>
      `;
    });
  }
  showModal('modalDossier');
}

function openEditModal(accNum) {
  const acc = ApexDB.getAccounts().find(a => a.account_number === accNum);
  if (!acc) return;
  document.getElementById('editAccNum').value = acc.account_number;
  document.getElementById('editName').value = acc.name;
  document.getElementById('editPhone').value = acc.phone;
  document.getElementById('editPin').value = '';
  showModal('modalEditAcc');
}

function openCashierModal(accNum) {
  const acc = ApexDB.getAccounts().find(a => a.account_number === accNum);
  if (!acc) return;
  document.getElementById('cashierAccNum').value = acc.account_number;
  document.getElementById('cashierTitle').innerText = `💵 Manager Cashier: ${acc.name} (#${acc.account_number})`;
  showModal('modalCashier');
}

function deleteCustomerAccount(accNum) {
  const acc = ApexDB.getAccounts().find(a => a.account_number === accNum);
  if (!acc) return;

  if (confirm(`⚠️ Are you sure you want to permanently close Account #${accNum} (${acc.name})?`)) {
    let accounts = ApexDB.getAccounts().filter(a => a.account_number !== accNum);
    let txs = ApexDB.getTransactions().filter(t => t.account_number !== accNum);
    ApexDB.saveAccounts(accounts);
    ApexDB.saveTransactions(txs);
    refreshManagerView();
    showToast(`Account #${accNum} closed and purged.`, 'info');
  }
}

// Render Global Ledger
function renderLedgerTable(txs, accounts) {
  const tbody = document.getElementById('ledgerTableBody');
  tbody.innerHTML = '';
  txs.forEach(t => {
    const acc = accounts.find(a => a.account_number === t.account_number);
    const isDeposit = t.type.includes('Deposit');
    tbody.innerHTML += `
      <tr>
        <td>#${t.id}</td>
        <td>${t.timestamp}</td>
        <td><strong>#${t.account_number}</strong></td>
        <td>${acc ? acc.name : 'Deleted Account'}</td>
        <td><span class="badge ${isDeposit ? 'badge-deposit' : 'badge-withdrawal'}">${t.type}</span></td>
        <td style="font-weight: 600; color: ${isDeposit ? 'var(--success-emerald)' : 'var(--danger-crimson)'}">${formatCurrency(t.amount)}</td>
        <td>${formatCurrency(t.balance_after)}</td>
      </tr>
    `;
  });
}

function filterLedger() {
  const type = document.getElementById('ledgerTypeFilter').value;
  const q = document.getElementById('ledgerSearchInput').value.toLowerCase().trim();
  const accounts = ApexDB.getAccounts();
  let txs = ApexDB.getTransactions();

  if (type !== 'All') {
    txs = txs.filter(t => t.type.includes(type));
  }
  if (q) {
    txs = txs.filter(t => {
      const acc = accounts.find(a => a.account_number === t.account_number);
      return t.account_number.includes(q) || (acc && acc.name.toLowerCase().includes(q));
    });
  }
  renderLedgerTable(txs, accounts);
}

// Render Security Table
function renderSecurityTable(logs) {
  const tbody = document.getElementById('securityTableBody');
  tbody.innerHTML = '';
  logs.forEach(l => {
    const isSuccess = l.status === 'SUCCESS';
    tbody.innerHTML += `
      <tr>
        <td>#${l.id}</td>
        <td>${l.timestamp}</td>
        <td><strong>${l.user_identifier}</strong></td>
        <td>${l.user_name}</td>
        <td><span class="badge">${l.role}</span></td>
        <td><span class="badge ${isSuccess ? 'badge-success' : 'badge-failed'}">${l.status}</span></td>
        <td>${l.failure_reason}</td>
      </tr>
    `;
  });
}

function filterSecurity() {
  const role = document.getElementById('secRoleFilter').value;
  const status = document.getElementById('secStatusFilter').value;
  const q = document.getElementById('secSearchInput').value.toLowerCase().trim();
  let logs = ApexDB.getLoginLogs();

  if (role !== 'All') {
    logs = logs.filter(l => l.role === role);
  }
  if (status !== 'All') {
    logs = logs.filter(l => l.status === status);
  }
  if (q) {
    logs = logs.filter(l => l.user_identifier.toLowerCase().includes(q) || l.user_name.toLowerCase().includes(q));
  }
  renderSecurityTable(logs);
}
