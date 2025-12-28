if (localStorage.getItem("token")) {
    window.location.href = "dashboard.html";
}

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("message");


loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (email === "" || password === "") {
        message.style.color = "red";
        message.textContent = "Please fill in all fields";
        return;
    }

    fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {
    if (data.message === "Login successful") {
    message.style.color = "green";
    message.textContent = data.message;

    // STORE TOKEN
    localStorage.setItem("token", data.token);

    // Redirect to dashboard
    setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 1000);

    console.log("Token stored:", data.token);
    }else {
            message.style.color = "red";
            message.textContent = data.message;
        }
    })
    .catch(() => {
        message.style.color = "red";
        message.textContent = "Server error";
    });
});
