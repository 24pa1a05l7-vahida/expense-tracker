const token = localStorage.getItem("token");
let expenseChart;

if (!token) {
    window.location.href = "login.html";
}

const expenseForm = document.getElementById("expenseForm");
const expenseList = document.getElementById("expenseList");
const totalAmountEl = document.getElementById("totalAmount");

// ================= LOAD EXPENSES =================
function loadExpenses() {
    fetch("http://localhost:5000/expenses", {
        headers: {
            Authorization: "Bearer " + token
        }
    })
    .then(res => res.json())
    .then(data => {
        if (!Array.isArray(data)) {
            alert("Session expired. Please login again.");
            localStorage.removeItem("token");
            window.location.href = "login.html";
            return;
        }

        expenseList.innerHTML = "";
        let total = 0;

        const categoryMap = {};

        data.forEach(exp => {
            const amount = Number(exp.amount);
            total += amount;

            categoryMap[exp.category] =
                (categoryMap[exp.category] || 0) + amount;

            const li = document.createElement("li");
li.innerHTML = `
    <span class="expense-text">
        ${exp.title} - ₹${amount} (${exp.category})
    </span>
    <span class="expense-actions">
        <button class="edit-btn"
            onclick="editExpense('${exp._id}', '${exp.title}', ${amount}, '${exp.category}')">
            Edit
        </button>
        <button class="delete-btn"
            onclick="deleteExpense('${exp._id}')">
            Delete
        </button>
    </span>
`;
        expenseList.appendChild(li);
        });

        totalAmountEl.innerText = total;

        renderChart(categoryMap);
    })
    .catch(err => {
        console.error(err);
    });
}

// ================= CHART =================
function renderChart(categoryMap) {
    const canvas = document.getElementById("expenseChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const labels = Object.keys(categoryMap);
    const values = Object.values(categoryMap);

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#ff6384",
                    "#36a2eb",
                    "#ffce56",
                    "#4caf50",
                    "#9c27b0"
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// ================= ADD EXPENSE =================
expenseForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;

    fetch("http://localhost:5000/expenses", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({ title, amount, category })
    })
    .then(res => res.json())
    .then(() => {
        expenseForm.reset();
        loadExpenses();
    });
});

// ================= DELETE =================
function deleteExpense(id) {
    fetch(`http://localhost:5000/expenses/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: "Bearer " + token
        }
    })
    .then(() => loadExpenses());
}

// ================= EDIT =================
function editExpense(id, title, amount, category) {
    const newTitle = prompt("Edit title", title);
    const newAmount = Number(prompt("Edit amount", amount));
    const newCategory = prompt("Edit category", category);

    fetch(`http://localhost:5000/expenses/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({
            title: newTitle,
            amount: newAmount,
            category: newCategory
        })
    })
    .then(() => loadExpenses());
}

// ================= LOGOUT =================
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}


loadExpenses();
