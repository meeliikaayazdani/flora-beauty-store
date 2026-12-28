
// دریافت فرم ورود کارشناس
const expertLoginForm = document.getElementById("expertLoginForm");

// دریافت محل نمایش خطا
const loginError = document.getElementById("loginError");

// اطلاعات حساب آزمایشی کارشناس
const EXPERT_USERNAME = "flora_expert";
const EXPERT_PASSWORD = "Flora@123";

// بررسی ارسال فرم
expertLoginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // دریافت اطلاعات واردشده
    const username = document
        .getElementById("expertUsername")
        .value
        .trim();

    const password = document
        .getElementById("expertPassword")
        .value;

    // بررسی نام کاربری و رمز عبور
    if (
        username === EXPERT_USERNAME &&
        password === EXPERT_PASSWORD
    ) {

        // ثبت وضعیت ورود کارشناس
        sessionStorage.setItem("floraExpertLoggedIn", "true");

        // ثبت نام کاربری کارشناس
        sessionStorage.setItem("floraExpertUsername", username);

        // انتقال به داشبورد کارشناس
        window.location.href = "dashboard.html";

    } else {

        // نمایش پیام خطا
        loginError.textContent =
            "نام کاربری یا رمز عبور اشتباه است.";

    }

});
