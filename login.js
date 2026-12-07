
const API_URL = "https://garv-arora-portfolio.onrender.com";

const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const loginButton = document.getElementById("login-button");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
    loginStatus.textContent = "";

    try {

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Login failed");
        }

        // Store token for this browser session
        sessionStorage.setItem("adminToken", data.access_token);

        loginStatus.textContent = "Login successful! Redirecting...";

        loginStatus.style.color = "green";

        // Open admin dashboard
        window.location.href = "admin.html";

    } catch (error) {

        loginStatus.textContent = error.message;
        loginStatus.style.color = "red";

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});
