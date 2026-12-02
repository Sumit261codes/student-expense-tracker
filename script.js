const form = document.getElementById("expenseForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const list = document.getElementById("expenseList");
const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filter");

const colors = {
  Food: "#7b73ff",
  Transport: "#32b994",
  Shopping: "#f4aa53",
  Education: "#5ba7e8",
  Bills: "#e879a9",
  Other: "#9ba1b3"
};

let expenses = JSON.parse(localStorage.getItem("spendwise-expenses")) || [];

const today = new Date();
dateInput.value = today.toISOString().slice(0, 10);
document.getElementById("today").textContent = today.toLocaleDateString("en-IN", {
  day: "numeric", month: "short", year: "numeric"
});

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

function saveExpenses() {
  localStorage.setItem("spendwise-expenses", JSON.stringify(expenses));
}

function render() {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const month = today.getMonth();
  const year = today.getFullYear();
  const monthTotal = expenses
    .filter(item => {
      const d = new Date(item.date + "T00:00:00");
      return d.getMonth() === month && d.getFullYear() === year;
    })
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("total").textContent = money(total);
  document.getElementById("monthTotal").textContent = money(monthTotal);
  document.getElementById("count").textContent = expenses.length;

  const query = searchInput.value.toLowerCase();
  const category = filterInput.value;
  const filtered = expenses.filter(item =>
    item.title.toLowerCase().includes(query) &&
    (category === "All" || item.category === category)
  ).sort((a, b) => b.date.localeCompare(a.date));

  list.innerHTML = "";
  filtered.forEach(item => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHTML(item.title)}</td>
      <td><span class="category-tag">${item.category}</span></td>
      <td>${new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"})}</td>
      <td class="amount">${money(item.amount)}</td>
      <td><button class="delete-btn" data-id="${item.id}" aria-label="Delete expense">✕</button></td>
    `;
    list.appendChild(row);
  });

  document.getElementById("emptyState").style.display = filtered.length ? "none" : "block";
  renderCategories();
}

function renderCategories() {
  const totals = {};
  expenses.forEach(item => {
    totals[item.category] = (totals[item.category] || 0) + item.amount;
  });

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const chart = document.getElementById("categoryChart");
  const legend = document.getElementById("categoryLegend");
  chart.innerHTML = "";
  legend.innerHTML = "";

  if (!total) {
    chart.innerHTML = '<div style="color:#a1a5b4;font-size:11px;padding:0 5px">Add expenses to see your breakdown</div>';
    return;
  }

  entries.forEach(([name, amount]) => {
    const segment = document.createElement("div");
    segment.className = "chart-segment";
    segment.style.width = (amount / total * 100) + "%";
    segment.style.background = colors[name];
    segment.title = name + ": " + money(amount);
    chart.appendChild(segment);

    const item = document.createElement("div");
    item.className = "legend-item";
    item.innerHTML = `<span class="legend-dot" style="background:${colors[name]}"></span><span>${name}</span><strong>${money(amount)}</strong>`;
    legend.appendChild(item);
  });
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  if (!title || amount <= 0 || !dateInput.value) return;

  expenses.push({
    id: Date.now(),
    title,
    amount,
    category: categoryInput.value,
    date: dateInput.value
  });

  saveExpenses();
  form.reset();
  dateInput.value = today.toISOString().slice(0, 10);
  render();
});

list.addEventListener("click", event => {
  const button = event.target.closest(".delete-btn");
  if (!button) return;
  expenses = expenses.filter(item => item.id !== Number(button.dataset.id));
  saveExpenses();
  render();
});

searchInput.addEventListener("input", render);
filterInput.addEventListener("change", render);
render();
