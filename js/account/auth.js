
import FloraStorage from "../common/storage.js";

document.addEventListener("DOMContentLoaded", function () {

    // =========================
    // بررسی قوانین رمز عبور
    // =========================

    function updatePasswordRules(password) {

        const rules = {
            length: {
                valid: password.length >= 8,
                message: "حداقل ۸ کاراکتر داشته باشد"
            },
            lowercase: {
                valid: /[a-z]/.test(password),
                message: "حداقل یک حرف کوچک انگلیسی داشته باشد"
            },
            uppercase: {
                valid: /[A-Z]/.test(password),
                message: "حداقل یک حرف بزرگ انگلیسی داشته باشد"
            },
            number: {
                valid: /[0-9]/.test(password),
                message: "حداقل یک عدد داشته باشد"
            },
            special: {
                valid: /[)@#$!(]/.test(password),
                message: "حداقل یک کاراکتر خاص مثل @ یا # داشته باشد"
            }
        };

        Object.keys(rules).forEach(function (rule) {

            const element = document.getElementById(rule);

            if (element) {
                element.textContent = rules[rule].valid ? "✓" : "✗";
                element.style.color = rules[rule].valid ? "green" : "red";
            }
        });

        return rules;
    }


    // =========================
    // مدیریت وضعیت ورود مشتری
    // =========================

    function saveLogin(user) {

        localStorage.setItem("floraLoggedIn", "true");
        localStorage.setItem("floraCurrentUserId", String(user.id));

        // پاک کردن وضعیت قدیمی نشست
        sessionStorage.removeItem("floraLoggedIn");
        sessionStorage.removeItem("floraCurrentUserId");
    }

    function clearLogin() {

        localStorage.removeItem("floraLoggedIn");
        localStorage.removeItem("floraCurrentUserId");

        sessionStorage.removeItem("floraLoggedIn");
        sessionStorage.removeItem("floraCurrentUserId");
    }


    // =========================
    // انتقال ورود قبلی به روش جدید
    // =========================

    if (
        sessionStorage.getItem("floraLoggedIn") === "true" &&
        sessionStorage.getItem("floraCurrentUserId")
    ) {

        if (!localStorage.getItem("floraLoggedIn")) {

            localStorage.setItem("floraLoggedIn", "true");

            localStorage.setItem(
                "floraCurrentUserId",
                sessionStorage.getItem("floraCurrentUserId")
            );
        }

        sessionStorage.removeItem("floraLoggedIn");
        sessionStorage.removeItem("floraCurrentUserId");
    }


    // =========================
    // ثبت نام چندکاربره
    // =========================

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        const passwordInput = document.getElementById("password");
        const confirmPasswordInput = document.getElementById("confirmPassword");

        if (passwordInput && confirmPasswordInput) {

            passwordInput.addEventListener("input", function () {
                updatePasswordRules(passwordInput.value);
            });

            registerForm.addEventListener("submit", function (event) {

                event.preventDefault();

                const firstName = document.getElementById("firstName").value.trim();
                const lastName = document.getElementById("lastName").value.trim();
                const email = document.getElementById("email").value.trim().toLowerCase();
                const phone = document.getElementById("phone").value.trim();

                const password = passwordInput.value;
                const confirmPassword = confirmPasswordInput.value;

                const terms = document.getElementById("acceptTerms");

                if (!firstName || !lastName || !email || !phone) {
                    alert("لطفاً تمام اطلاعات را وارد کنید.");
                    return;
                }

                const passwordRules = updatePasswordRules(password);

                const invalidRules = Object.values(passwordRules)
                    .filter(rule => !rule.valid)
                    .map(rule => "• " + rule.message);

                if (invalidRules.length > 0) {
                    alert(
                        "رمز عبور شما این شرایط را ندارد:\n\n" +
                        invalidRules.join("\n")
                    );
                    return;
                }

                if (password !== confirmPassword) {
                    alert("رمز عبور و تکرار آن یکسان نیستند.");
                    return;
                }

                if (terms && !terms.checked) {
                    alert("لطفاً قوانین سایت را بپذیرید.");
                    return;
                }

                if (!/^09[0-9]{9}$/.test(phone)) {
                    alert("شماره موبایل معتبر نیست.");
                    return;
                }

                const users = FloraStorage.getUsers();

                const duplicateUser = users.find(user =>
                    user.email === email ||
                    user.phone === phone
                );

                if (duplicateUser) {
                    alert("این ایمیل یا شماره موبایل قبلاً ثبت‌نام شده است.");
                    return;
                }

                const newUser = {
                    firstName,
                    lastName,
                    email,
                    phone,
                    password,
                    birthDate: "",
                    gender: ""
                };

                FloraStorage.addUser(newUser);

                // ثبت نام به معنی ورود خودکار نیست
                clearLogin();

                alert("ثبت‌نام با موفقیت انجام شد.");

                window.location.href = "login.html";
            });
        }
    }


    // =========================
    // ورود چندکاربره
    // =========================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const identifierInput = document.getElementById("email");
            const passwordInput = document.getElementById("password");

            const identifier = identifierInput.value.trim().toLowerCase();
            const password = passwordInput.value;

            const messageElement = document.getElementById("loginMessage");

            if (messageElement) {
                messageElement.textContent = "";
                messageElement.hidden = true;
            }

            const user = FloraStorage.findUser(identifier);

            if (!user || password !== user.password) {

                const errorMessage =
                    "ایمیل، شماره موبایل یا رمز عبور اشتباه است.";

                if (
                    loginForm.dataset.loginMode === "modal" &&
                    messageElement
                ) {

                    messageElement.textContent = errorMessage;
                    messageElement.hidden = false;

                } else {

                    alert(errorMessage);
                }

                return;
            }

            // ذخیره دائمی ورود مشتری
            saveLogin(user);

            // ورود موفق از پنجره شناور
            if (loginForm.dataset.loginMode === "modal") {

                document.dispatchEvent(
                    new CustomEvent("flora:login-success", {
                        detail: {
                            user: user
                        }
                    })
                );

                return;
            }

            // ورود موفق از صفحه مستقل
            alert("با موفقیت وارد حساب کاربری شدید.");

            window.location.href = "profile.html";
        });
    }

});
