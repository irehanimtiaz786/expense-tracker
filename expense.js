const STORAGE_KEY = "transactions";

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const addBtn = document.getElementById("addBtn");
const clearBtn = document.getElementById("clearBtn");
const transactionList = document.getElementById("transactionList");
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const recordCountEl = document.getElementById("recordCount");

let transactions = loadTransactions();

render();

addBtn.addEventListener("click", addTransaction);
clearBtn.addEventListener("click", clearAllTransactions);
transactionList.addEventListener("click", onListClick);

function loadTransactions() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function addTransaction() {
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;

  if (!title || Number.isNaN(amount) || amount <= 0) {
    alert("Please enter a valid category and amount.");
    return;
  }

  const item = {
    id: createTransactionId(),
    title,
    amount,
    type
  };

  transactions.push(item);
  saveTransactions();
  render();

  titleInput.value = "";
  amountInput.value = "";
  typeInput.value = "income";
  titleInput.focus();
}

function clearAllTransactions() {
  if (!transactions.length) {
    return;
  }

  const shouldClear = window.confirm("Clear all saved transactions?");
  if (!shouldClear) {
    return;
  }

  transactions = [];
  localStorage.removeItem(STORAGE_KEY);
  render();
}

function onListClick(event) {
  const deleteButton = event.target.closest(".delete-btn");
  if (!deleteButton) {
    return;
  }

  const { id } = deleteButton.dataset;
  transactions = transactions.filter((item) => item.id !== id);
  saveTransactions();
  render();
}

function render() {
  renderTransactions();
  renderTotals();
}

function renderTransactions() {
  transactionList.innerHTML = "";

  if (!transactions.length) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.textContent = "No transactions yet. Add your first one.";
    transactionList.appendChild(emptyItem);
    recordCountEl.textContent = "0 records";
    return;
  }

  const fragment = document.createDocumentFragment();

  transactions.forEach((item) => {
    const li = document.createElement("li");
    li.className = `tx-item ${item.type}`;

    const title = document.createElement("span");
    title.className = "tx-title";
    title.textContent = item.title;

    const amount = document.createElement("span");
    amount.className = "tx-amount";
    amount.textContent = `${item.type === "income" ? "+" : "-"}${formatCurrency(item.amount)}`;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.dataset.id = item.id;
    deleteBtn.textContent = "Delete";

    li.appendChild(title);
    li.appendChild(amount);
    li.appendChild(deleteBtn);
    fragment.appendChild(li);
  });

  transactionList.appendChild(fragment);
  recordCountEl.textContent = `${transactions.length} ${transactions.length === 1 ? "record" : "records"}`;
}

function renderTotals() {
  const totals = transactions.reduce(
    (acc, item) => {
      if (item.type === "income") {
        acc.income += item.amount;
      } else {
        acc.expense += item.amount;
      }
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const netBalance = totals.income - totals.expense;

  incomeEl.textContent = formatCurrency(totals.income);
  expenseEl.textContent = formatCurrency(totals.expense);
  balanceEl.textContent = formatCurrency(netBalance);
  balanceEl.classList.toggle("negative", netBalance < 0);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

function createTransactionId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
