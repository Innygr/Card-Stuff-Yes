"use strict";

const loginForm = document.getElementById("admin-login-form");
const usernameInput = document.getElementById("admin-username");
const passwordInput = document.getElementById("admin-password");
const loginButton = document.getElementById("admin-login-button");
const statusMessage = document.getElementById("admin-login-status");
const apiBaseUrl = String(window.CSY_CONFIG?.apiBaseUrl || "").replace(/\/+$/, "");

function setStatus(message, type = "") {
    statusMessage.textContent = message;
    statusMessage.className = "status-message" + (type ? " " + type : "");
}

loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    setStatus("Logging in...");
    loginButton.disabled = true;

    try {
        const response = await fetch(apiBaseUrl + "/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                username: usernameInput.value.trim(),
                password: passwordInput.value
            })
        });

        // PostgreSQL servers have no separate admin login. The admin page
        // checks the account session and sends signed-out visitors to sign in.
        if (response.status === 410) {
            window.location.href = "./admin.html";
            return;
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Admin login failed.");

        setStatus("Login successful.", "success");
        window.location.href = "./admin.html";
    } catch (error) {
        setStatus(error.message || "Unable to log in.", "error");
        loginButton.disabled = false;
    }
});
