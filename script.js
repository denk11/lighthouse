document.addEventListener("DOMContentLoaded", () => {
    const signinBox = document.getElementById("signin-box");
    const signupBox = document.getElementById("signup-box");
    const toSignupBtn = document.getElementById("to-signup");
    const toSigninBtn = document.getElementById("to-signin");

    toSignupBtn.addEventListener("click", (e) => {
        e.preventDefault();
        signinBox.classList.remove("active");
        setTimeout(() => {
            signupBox.classList.add("active");
        }, 150);
    });

    toSigninBtn.addEventListener("click", (e) => {
        e.preventDefault();
        signupBox.classList.remove("active");
        setTimeout(() => {
            signinBox.classList.add("active");
        }, 150);
    });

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

    const signinForm = document.getElementById("signin-form");
    signinForm.addEventListener("submit", async (e) => {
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
            try {
                const response = await fetch("/api/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: emailInput.value,
                        password: passwordInput.value
                    })
                });
                const data = await response.json();
                alert(data.message);
            } catch (error) {
                alert("Server connection error");
            }
        }
    });

    const signupForm = document.getElementById("signup-form");
    signupForm.addEventListener("submit", async (e) => {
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
            try {
                const response = await fetch("/api/signup", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        fullName: nameInput.value,
                        email: emailInput.value,
                        password: passwordInput.value
                    })
                });
                const data = await response.json();
                alert(data.message);
                if (response.ok) {
                    signupForm.reset();
                }
            } catch (error) {
                alert("Server connection error");
            }
        }
    });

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
