
document.addEventListener("DOMContentLoaded", () => {

    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    // Создаём области для сообщений
    function createMessage(form, id) {
        const message = document.createElement("div");
        message.id = id;
        message.style.display = "none";
        message.style.marginTop = "12px";
        message.style.padding = "10px";
        message.style.borderRadius = "8px";
        form.insertAdjacentElement("afterend", message);
        return message;
    }

    const registerMessage = createMessage(
        registerForm,
        "registerMessage"
    );

    const loginMessage = createMessage(
        loginForm,
        "loginMessage"
    );

    function showMessage(element, message, success = false) {
        element.textContent = message;
        element.style.display = "block";
        element.style.background = success ? "#e8fff3" : "#fff0f0";
        element.style.color = success ? "#168653" : "#c33b3b";
    }

    function clearMessages() {
        registerMessage.style.display = "none";
        loginMessage.style.display = "none";
    }

    // Запросы к серверу
    async function sendRequest(url, method, data = null) {
        const options = {
            method,
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            }
        };

        if (data !== null) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message || "Произошла ошибка."
            );
        }

        return result;
    }

    function setButtonLoading(button, loading, originalText) {
        button.disabled = loading;
        button.style.opacity = loading ? "0.7" : "1";
        button.textContent = loading ? "Подожди..." : originalText;
    }

    // РЕГИСТРАЦИЯ
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearMessages();

        const username = document.getElementById("registerUsername").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const button = registerForm.querySelector("button[type='submit']");
        const originalText = button.textContent;

        if (username.length < 3 || username.length > 30) {
            showMessage(registerMessage, "Имя должно содержать от 3 до 30 символов.");
            return;
        }

        if (password.length < 8) {
            showMessage(registerMessage, "Пароль должен содержать минимум 8 символов.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage(registerMessage, "Пароли не совпадают.");
            return;
        }

        try {
            setButtonLoading(button, true, originalText);

            const result = await sendRequest(
                "/api/auth/register",
                "POST",
                { username, password }
            );

            if (result.authenticated === true) {
                window.location.href = "index.html";
                return;
            }

            registerForm.reset();

            showMessage(
                registerMessage,
                result.message || "Аккаунт создан. Теперь войди.",
                true
            );

        } catch (error) {
            showMessage(registerMessage, error.message);
        } finally {
            setButtonLoading(button, false, originalText);
        }
    });

    // ВХОД
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearMessages();

        const username = document.getElementById("loginUsername").value.trim();
        const password = document.getElementById("loginPassword").value;

        const button = loginForm.querySelector("button[type='submit']");
        const originalText = button.textContent;

        if (!username || !password) {
            showMessage(loginMessage, "Заполни все поля.");
            return;
        }

        try {
            setButtonLoading(button, true, originalText);

            const result = await sendRequest(
                "/api/auth/login",
                "POST",
                { username, password }
            );

            if (result.authenticated !== true) {
                throw new Error("Не удалось выполнить вход.");
            }

            window.location.href = "index.html";

        } catch (error) {
            showMessage(loginMessage, error.message);
        } finally {
            setButtonLoading(button, false, originalText);
        }
    });

    // ВЫХОД
    async function logout() {
        try {
            await sendRequest("/api/auth/logout", "POST");
            window.location.href = "login.html";
        } catch (error) {
            alert(error.message);
        }
    }

    // УДАЛЕНИЕ АККАУНТА
    async function deleteAccount() {
        if (!confirm("Действительно удалить аккаунт? Это действие нельзя отменить.")) {
            return;
        }

        try {
            await sendRequest("/api/auth/account", "DELETE");
            alert("Аккаунт удалён.");
            window.location.href = "login.html";
        } catch (error) {
            alert(error.message);
        }
    }

    window.MyNotesAuth = {
        logout,
        deleteAccount
    };

});
