const signupForm = document.getElementById("signupForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("signupEmail");
const passwordInput = document.getElementById("signupPassword");
const message = document.getElementById("signupMessage");

signupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (name === "" || email === "" || password === "") {
        message.style.color = "red";
        message.textContent = "Please fill in all fields";
        return;
    }

    fetch("http://localhost:5000/signup", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
    })
    .then(res => res.json())
    .then(data => {
        message.style.color = "green";
        message.textContent = data.message;
    })
    .catch(() => {
        message.style.color = "red";
        message.textContent = "Server error";
    });
});
