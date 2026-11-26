
// EXPENSES DRAFT
// Complete JavaScript - Steps 8, 9 and 10

const storageKey = "expensesDraft";

let transactions = [];
let storageError = false;

try {
    const saved = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
    );

    if (!Array.isArray(saved)) {
        throw new Error("Invalid saved data");
    }

    transactions = saved;

} catch (error) {
    storageError = true;
    alert("Existing storage could not be read. Do not clear browser data.");
}

let period = "all";
let editingId = null;

const $ = id => document.getElementById(id);

const modal = $("transactionModal");
const form = $("transactionForm");

// Currency formatting

function money(amount) {
    return (amount / 100).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Save data

function saveData() {

    if (storageError) {
        alert("Storage needs to be repaired first.");
        return false;
    }

    try {
        localStorage.setItem(
            storageKey,
            JSON.stringify(transactions)
        );

        return true;

    } catch (error) {
        alert("Unable to save transaction.");
        return false;
    }
}

// Income categories

const incomeCategories = [
    "Family",
    "Salary",
    "Business",
    "Scholarship",
    "Gift",
    "Refund",
    "Other"
];

// Expense categories

const expenseCategories = [
    "Food",
    "Room Rent",
    "Groceries",
    "Travel",
    "Petrol",
    "Education",
    "Shopping",
    "Medical",
    "Mobile Recharge",
    "Electricity",
    "Entertainment",
    "Personal Care",
    "Other"
];

// Category dropdown

function updateCategories() {

    const type = $("transactionType").value;

    const categories = type === "income"
        ? incomeCategories
        : expenseCategories;

    $("category").replaceChildren();

    categories.forEach(name => {
        $("category").add(new Option(name, name));
    });
}

// Set date and time

function setDateTime(date) {

    const local = new Date(
        date.getTime() -
        date.getTimezoneOffset() * 60000
    ).toISOString();

    $("transactionDate").value = local.slice(0, 10);
    $("transactionTime").value = local.slice(11, 16);
}

// Open transaction form

function openTransactionForm(type) {

    editingId = null;

    form.reset();

    $("transactionType").value = type;

    $("formTitle").textContent =
        type === "income"
        ? "Add Income"
        : "Add Expense";

    setDateTime(new Date());

    updateCategories();

    modal.style.display = "flex";
}

// Edit transaction

function editTransaction(id) {

    const t = transactions.find(t => t.id === id);

    if (!t) return;

    openTransactionForm(t.type);

    editingId = id;

    $("formTitle").textContent = "Edit Transaction";

    $("amount").value = t.amount / 100;

    $("description").value = t.description;

    const category = $("category");

    if (![...category.options].some(
        o => o.value === t.category
    )) {
        category.add(new Option(t.category, t.category));
    }

    category.value = t.category;

    $("paymentMethod").value =
        t.paymentMethod || "Other";

    setDateTime(new Date(t.date));
}

// Save transaction

form.onsubmit = function(event) {

    event.preventDefault();

    const amount = Math.round(
        Number($("amount").value) * 100
    );

    const description = $("description").value.trim();

    const date = new Date(
        $("transactionDate").value +
        "T" +
        $("transactionTime").value
    );

    if (
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        !description ||
        isNaN(date.getTime())
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {

        id: editingId || crypto.randomUUID(),

        type: $("transactionType").value,

        amount: amount,

        description: description,

        category: $("category").value,

        paymentMethod: $("paymentMethod").value,

        date: date.toISOString()
    };

    const previous = [...transactions];

    if (editingId) {

        transactions = transactions.map(t =>
            t.id === editingId ? transaction : t
        );

    } else {

        transactions.push(transaction);
    }

    if (!saveData()) {
        transactions = previous;
        return;
    }

    editingId = null;

    modal.style.display = "none";

    form.reset();

    renderTransactions();
};

// Filter transactions

function getFilteredTransactions() {

    const today = new Date();

    return transactions.filter(t => {

        const date = new Date(t.date);

        if (period === "day") {
            return date.toDateString() ===
                today.toDateString();
        }

        if (period === "month") {
            return date.getMonth() === today.getMonth()
                && date.getFullYear() === today.getFullYear();
        }

        if (period === "year") {
            return date.getFullYear() === today.getFullYear();
        }

        return true;
    });
}

// Display transactions

function renderTransactions() {

    const filtered = getFilteredTransactions();

    let income = 0;
    let expense = 0;

    filtered.forEach(t => {

        if (t.type === "income") {
            income += t.amount;
        } else {
            expense += t.amount;
        }
    });

    $("income").textContent = money(income);

    $("expense").textContent = money(expense);

    $("balance").textContent = money(income - expense);

    const container = $("transactions");

    container.replaceChildren();

    if (filtered.length === 0) {

        container.textContent = "No transactions yet.";

        return;
    }

    filtered.sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    filtered.forEach(t => {

        const item = document.createElement("div");

        item.className = "transaction-item";

        const details = document.createElement("div");

        details.className = "transaction-details";

        const name = document.createElement("strong");

        name.textContent = t.description;

        const category = document.createElement("p");

        category.textContent = t.category;

        const payment = document.createElement("p");

        payment.textContent =
            "Payment: " + (t.paymentMethod || "Not recorded");

        const date = document.createElement("small");

        date.textContent =
            new Date(t.date).toLocaleString("en-IN");

        details.append(name, category, payment, date);

        const right = document.createElement("div");

        right.className = "transaction-right";

        const amount = document.createElement("strong");

        amount.className = t.type === "income"
            ? "income-text"
            : "expense-text";

        amount.textContent =
            (t.type === "income" ? "+" : "-") +
            money(t.amount);

        const buttons = document.createElement("div");

        buttons.className = "transaction-buttons";

        const edit = document.createElement("button");

        edit.textContent = "Edit";

        edit.className = "edit-btn";

        edit.onclick = () => editTransaction(t.id);

        const remove = document.createElement("button");

        remove.textContent = "Delete";

        remove.className = "delete-btn";

        remove.onclick = () => deleteTransaction(t.id);

        buttons.append(edit, remove);

        right.append(amount, buttons);

        item.append(details, right);

        container.appendChild(item);
    });
}

// Delete transaction

function deleteTransaction(id) {

    if (!confirm("Delete this transaction?")) return;

    const previous = [...transactions];

    transactions = transactions.filter(
        t => t.id !== id
    );

    if (!saveData()) {

        transactions = previous;

        return;
    }

    renderTransactions();
}

// Connect all buttons

$("addIncome").onclick = () =>
    openTransactionForm("income");

$("addExpense").onclick = () =>
    openTransactionForm("expense");

$("transactionType").onchange = updateCategories;

$("cancelForm").onclick = () => {

    editingId = null;

    modal.style.display = "none";
};

// Connect filters

document.querySelectorAll(".filters button")
    .forEach(button => {

        button.onclick = () => {

            period = button.dataset.period;

            document.querySelectorAll(".filters button")
                .forEach(b => b.classList.remove("active"));

            button.classList.add("active");

            renderTransactions();
        };
    });

document.querySelector('[data-period="all"]')
    .classList.add("active");

// Navigation

$("home").onclick = () => {
    window.scrollTo(0, 0);
};

$("history").onclick = () => {

    document.querySelector("section")
        .scrollIntoView({ behavior: "smooth" });
};

$("reports").onclick = () => {
    alert("Reports will be added in Step 11.");
};

$("settings").onclick = () => {
    alert("Settings will be added later.");
};

// Load saved transactions

renderTransactions();



// STEP 11 - Financial Reports

const reportsModal = $("reportsModal");
const reportPeriod = $("reportPeriod");

const chartColors = [
    "#16805d",
    "#4285f4",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#6366f1",
    "#84cc16",
    "#64748b",
    "#92400e",
    "#0891b2",
    "#be185d"
];

function getReportTransactions() {

    const now = new Date();
    const selected = reportPeriod.value;

    return transactions.filter(t => {

        const date = new Date(t.date);

        if (selected === "day") {
            return date.toDateString() ===
                now.toDateString();
        }

        if (selected === "month") {
            return date.getMonth() === now.getMonth()
                && date.getFullYear() === now.getFullYear();
        }

        if (selected === "year") {
            return date.getFullYear() === now.getFullYear();
        }

        return true;
    });
}

function createCategoryChart(type) {

    const filtered = getReportTransactions()
        .filter(t => t.type === type);

    const categories = new Map();

    let total = 0;

    filtered.forEach(t => {

        categories.set(
            t.category,
            (categories.get(t.category) || 0) + t.amount
        );

        total += t.amount;
    });

    const chart = $(type + "Chart");
    const legend = $(type + "Legend");

    const totalElement = $(
        type === "income"
        ? "reportIncome"
        : "reportExpense"
    );

    totalElement.textContent = money(total);

    legend.replaceChildren();

    if (total === 0) {

        chart.style.background = "#e0e7e3";

        legend.textContent =
            "No transactions available.";

        return;
    }

    let start = 0;
    const segments = [];

    [...categories.entries()]
        .sort((a, b) => b[1] - a[1])
        .forEach(([name, amount], index) => {

        const percentage = amount / total * 100;
        const end = start + percentage;

        const color =
            chartColors[index % chartColors.length];

        segments.push(
            `${color} ${start}% ${end}%`
        );

        start = end;

        const item = document.createElement("div");
        item.className = "legend-item";

        const dot = document.createElement("span");
        dot.className = "legend-color";
        dot.style.background = color;

        const category = document.createElement("span");
        category.className = "legend-name";
        category.textContent = name;

        const value = document.createElement("span");
        value.className = "legend-amount";
        value.textContent = money(amount);

        const percent = document.createElement("span");
        percent.className = "legend-percent";
        percent.textContent = percentage.toFixed(1) + "%";

        item.append(dot, category, value, percent);

        legend.appendChild(item);
    });

    chart.style.background =
        `conic-gradient(${segments.join(",")})`;
}

function showReports() {

    createCategoryChart("expense");
    createCategoryChart("income");
}

$("reports").onclick = () => {

    reportPeriod.value = period;

    showReports();

    reportsModal.style.display = "flex";
};

reportPeriod.onchange = showReports;

$("closeReports").onclick = () => {

    reportsModal.style.display = "none";
};



// STEP 12 - PDF Export

function exportPDF() {

    const data = getReportTransactions().sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    if (data.length === 0) {
        alert("No transactions available to export.");
        return;
    }

    const pdfWindow = window.open("", "_blank");

    if (!pdfWindow) {
        alert("Please allow browser pop-ups.");
        return;
    }

    let income = 0;
    let expense = 0;

    data.forEach(t => {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expense += t.amount;
        }
    });

    const escapeHTML = value =>
        String(value ?? "").replace(
            /[&<>"']/g,
            c => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[c]
        );

    let rows = "";

    data.forEach((t, index) => {

        rows += `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(new Date(t.date)
                .toLocaleString("en-IN"))}</td>
            <td>${escapeHTML(t.description)}</td>
            <td>${escapeHTML(t.category)}</td>
            <td>${escapeHTML(t.paymentMethod || "-")}</td>
            <td class="income">
                ${t.type === "income"
                    ? money(t.amount) : "-"}
            </td>
            <td class="expense">
                ${t.type === "expense"
                    ? money(t.amount) : "-"}
            </td>
        </tr>`;
    });

    const selectedPeriod =
        reportPeriod.options[
            reportPeriod.selectedIndex
        ].text;

    pdfWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Expenses Draft - Financial Statement</title>

        <style>

            @page {
                size: A4 landscape;
                margin: 12mm;
            }

            body {
                font-family: Arial, sans-serif;
                padding: 15px;
                color: #222;
            }

            h1 {
                color: #123c32;
                text-align: center;
                margin-bottom: 5px;
            }

            .subtitle {
                text-align: center;
                color: #666;
            }

            .summary {
                display: flex;
                gap: 15px;
                margin: 25px 0;
            }

            .card {
                flex: 1;
                border: 1px solid #ccc;
                border-radius: 10px;
                padding: 15px;
            }

            .income {
                color: #15803d;
            }

            .expense {
                color: #dc2626;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                font-size: 11px;
                overflow-wrap: anywhere;
            }

            th, td {
                border: 1px solid #ccc;
                padding: 9px;
                text-align: left;
            }

            th {
                background: #123c32;
                color: white;
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
            }

            tr {
                break-inside: avoid;
            }

            tr:nth-child(even) {
                background: #f5f5f5;
            }

            footer {
                text-align: center;
                margin-top: 25px;
                font-size: 11px;
                color: #666;
            }

            button {
                padding: 12px 25px;
                background: #16805d;
                color: white;
                border: none;
                border-radius: 8px;
                cursor: pointer;
            }

            @media print {
                button {
                    display: none;
                }
            }

        </style>
    </head>

    <body>

        <h1>Expenses Draft</h1>

        <p class="subtitle">
            Personal Financial Statement
        </p>

        <p>
            <b>Period:</b>
            ${escapeHTML(selectedPeriod)}
        </p>

        <p>
            <b>Generated:</b>
            ${new Date().toLocaleString("en-IN")}
        </p>

        <div class="summary">

            <div class="card">
                Total Credited
                <h2 class="income">${money(income)}</h2>
            </div>

            <div class="card">
                Total Debited
                <h2 class="expense">${money(expense)}</h2>
            </div>

            <div class="card">
                Net Balance
                <h2>${money(income - expense)}</h2>
            </div>

        </div>

        <h2>Transaction History</h2>

        <table>
            <thead>
                <tr>
                    <th>No.</th>
                    <th>Date & Time</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Payment Mode</th>
                    <th>Credit</th>
                    <th>Debit</th>
                </tr>
            </thead>

            <tbody>
                ${rows}
            </tbody>
        </table>

        <p>
            <b>Total Transactions:</b> ${data.length}
        </p>

        <footer>
            Generated by Expenses Draft
            | Your Personal Expense Manager
        </footer>

        <br>

        <button onclick="window.print()">
            Save as PDF / Print
        </button>

    </body>
    </html>
    `);

    pdfWindow.document.close();
}

$("exportPDF").onclick = exportPDF;



// STEP 13 - Backup Functionality

const settingsModal = $("settingsModal");

const backupDateKey = "expensesDraftLastBackup";

// Update storage information

function updateStorageInfo() {

    $("totalRecords").textContent =
        transactions.length;

    const lastBackup =
        localStorage.getItem(backupDateKey);

    $("lastBackup").textContent = lastBackup
        ? new Date(lastBackup).toLocaleString("en-IN")
        : "Not yet created";
}

// Open Settings

$("settings").onclick = () => {

    updateStorageInfo();

    settingsModal.style.display = "flex";
};

// Close Settings

$("closeSettings").onclick = () => {

    settingsModal.style.display = "none";
};

// Download Backup

function downloadBackup() {

    if (storageError) {
        alert("Storage error. Backup cannot be created.");
        return;
    }

    const backup = {
        app: "Expenses Draft",
        version: "1.0.0",
        backupDate: new Date().toISOString(),
        totalTransactions: transactions.length,
        transactions: transactions
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const date = new Date()
        .toLocaleDateString("en-CA");

    link.href = url;

    link.download =
        "Expenses-Draft-Backup-" + date + ".json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    try {
        localStorage.setItem(
            backupDateKey,
            new Date().toISOString()
        );

        updateStorageInfo();
    } catch (error) {
        console.warn("Backup date could not be saved.");
    }

    alert("Backup download started. Check Downloads.");
}

$("downloadBackup").onclick = downloadBackup;



// STEP 13.4 - Restore Backup

$("restoreBackup").onclick = () => {
    $("backupFile").value = "";
    $("backupFile").click();
};

$("backupFile").onchange = async function(event) {

    const file = event.target.files[0];

    if (!file) return;

    try {

        const text = await file.text();
        const backup = JSON.parse(text);

        if (
            backup.app !== "Expenses Draft" ||
            !Array.isArray(backup.transactions)
        ) {
            alert("Invalid backup file.");
            return;
        }

        const valid = backup.transactions.every(t =>
            t &&
            typeof t.id === "string" &&
            ["income", "expense"].includes(t.type) &&
            Number.isSafeInteger(t.amount) &&
            t.amount > 0 &&
            typeof t.description === "string" &&
            typeof t.category === "string" &&
            typeof t.date === "string" &&
            !isNaN(new Date(t.date).getTime())
        );

        if (!valid) {
            alert("Backup contains invalid transactions.");
            return;
        }

        const confirmed = confirm(
            "Backup contains " +
            backup.transactions.length +
            " transactions.\n\n" +
            "Do you want to import them?\n" +
            "Existing transactions will be preserved."
        );

        if (!confirmed) return;

        const previous = [...transactions];

        const existingIds = new Set(
            transactions.map(t => t.id)
        );

        let imported = 0;

        backup.transactions.forEach(t => {

            if (!existingIds.has(t.id)) {

                transactions.push(t);

                existingIds.add(t.id);

                imported++;
            }
        });

        if (!saveData()) {
            transactions = previous;
            return;
        }

        renderTransactions();

        updateStorageInfo();

        alert(
            "Backup restored successfully!\n\n" +
            "Imported transactions: " + imported +
            "\nDuplicates skipped: " +
            (backup.transactions.length - imported) +
            "\nTotal transactions: " +
            transactions.length
        );

    } catch (error) {

        alert("Unable to restore backup. Check your file.");

        console.error(error);
    }

    finally {
        $("backupFile").value = "";
    }
};



// STEP 14.5 - Register Service Worker

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./sw.js")

            .then(registration => {

                console.log(
                    "Service Worker registered successfully",
                    registration
                );

            })

            .catch(error => {

                console.error(
                    "Service Worker registration failed",
                    error
                );

            });

    });

}
