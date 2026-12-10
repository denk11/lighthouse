document.addEventListener("DOMContentLoaded", () => {
    // Елементи перемикання форм
    const signinBox = document.getElementById("signin-box");
    const signupBox = document.getElementById("signup-box");
    const toSignupBtn = document.getElementById("to-signup");
    const toSigninBtn = document.getElementById("to-signin");

    // Перемикання на Sign Up
    toSignupBtn.addEventListener("click", (e) => {
        e.preventDefault();
        signinBox.classList.remove("active");
        setTimeout(() => {
            signupBox.classList.add("active");
        }, 150);
    });

    // Перемикання на Sign In
    toSigninBtn.addEventListener("click", (e) => {
        e.preventDefault();
        signupBox.classList.remove("active");
        setTimeout(() => {
            signinBox.classList.add("active");
        }, 150);
    });

    // Показ / Приховання пароля
    const toggleButtons = document.querySelectorAll(".toggle-password");
    toggleButtons.forEach(button => {
        button.addEventListener("click", () => {
            const input = button.parentElement.querySelector("input");
            const icon = button.querySelector("i");
            if (input.type === "password") {
                input.type = "text";
                icon.classList.replace("fa-eye", "fa-eye-slash");
            } else {
                input.type = "password";
                icon.classList.replace("fa-eye-slash", "fa-eye");
            }
        });
    });

    // Валідація форми Sign In
    const signinForm = document.getElementById("signin-form");
    signinForm.addEventListener("submit", (e) => {
        e.preventDefault();
        let isValid = true;

        const emailInput = document.getElementById("signin-email");
        const passwordInput = document.getElementById("signin-password");

        if (!validateEmail(emailInput.value)) {
            showError(emailInput);
            isValid = false;
        } else {
            clearError(emailInput);
        }

        if (passwordInput.value.trim() === "") {
            showError(passwordInput);
            isValid = false;
        } else {
            clearError(passwordInput);
        }

        if (isValid) {
            alert("Вхід успішний!");
            // Тут можна робити API-запит
        }
    });

    // Валідація форми Sign Up
    const signupForm = document.getElementById("signup-form");
    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        let isValid = true;

        const nameInput = document.getElementById("signup-name");
        const emailInput = document.getElementById("signup-email");
        const passwordInput = document.getElementById("signup-password");
        const confirmInput = document.getElementById("signup-confirm");
        const termsCheck = document.getElementById("terms-agree");

        if (nameInput.value.trim() === "") {
            showError(nameInput);
            isValid = false;
        } else {
            clearError(nameInput);
        }

        if (!validateEmail(emailInput.value)) {
            showError(emailInput);
            isValid = false;
        } else {
            clearError(emailInput);
        }

        if (passwordInput.value.length < 8) {
            showError(passwordInput);
            isValid = false;
        } else {
            clearError(passwordInput);
        }

        if (confirmInput.value !== passwordInput.value || confirmInput.value === "") {
            showError(confirmInput);
            isValid = false;
        } else {
            clearError(confirmInput);
        }

        const termsGroup = termsCheck.closest(".form-actions");
        if (!termsCheck.checked) {
            termsGroup.classList.add("invalid");
            termsGroup.querySelector(".checkbox-error").style.display = "block";
            isValid = false;
        } else {
            termsGroup.classList.remove("invalid");
            termsGroup.querySelector(".checkbox-error").style.display = "none";
        }

        if (isValid) {
            alert("Акаунт створено успішно!");
        }
    });

    // Допоміжні функції
    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function showError(input) {
        const group = input.closest(".input-group");
        if (group) group.classList.add("invalid");
    }

    function clearError(input) {
        const group = input.closest(".input-group");
        if (group) group.classList.remove("invalid");
    }
});