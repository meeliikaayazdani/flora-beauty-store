
import FloraStorage from "../common/storage.js";

document.addEventListener("DOMContentLoaded", function () {

    const profileForm = document.getElementById("profileForm");

    // =========================
    // بررسی وضعیت ورود مشتری
    // =========================

    if (localStorage.getItem("floraLoggedIn") !== "true") {

        alert("برای مشاهده پروفایل ابتدا وارد حساب کاربری شوید.");
        window.location.href = "login.html";
        return;
    }

    // دریافت شناسه کاربر واردشده
    const currentUserId = localStorage.getItem("floraCurrentUserId");

    // دریافت کاربران
    let users = FloraStorage.getUsers();

    // پیدا کردن کاربر فعلی
    let user = users.find(item =>
        String(item.id) === currentUserId
    );

    if (!user) {

        localStorage.removeItem("floraLoggedIn");
        localStorage.removeItem("floraCurrentUserId");

        sessionStorage.removeItem("floraLoggedIn");
        sessionStorage.removeItem("floraCurrentUserId");

        alert("اطلاعات حساب کاربری پیدا نشد.");
        window.location.href = "login.html";
        return;
    }

    // =========================
    // نمایش اطلاعات کاربر
    // =========================

    document.getElementById("firstName").value = user.firstName || "";
    document.getElementById("lastName").value = user.lastName || "";
    document.getElementById("email").value = user.email || "";
    document.getElementById("phone").value = user.phone || "";
    document.getElementById("birthDate").value = user.birthDate || "";
    document.getElementById("gender").value = user.gender || "";


    // =========================
    // ذخیره تغییرات پروفایل
    // =========================

    if (profileForm) {

        profileForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const updatedUser = {
                ...user,
                firstName: document.getElementById("firstName").value.trim(),
                lastName: document.getElementById("lastName").value.trim(),
                email: document.getElementById("email").value.trim().toLowerCase(),
                phone: document.getElementById("phone").value.trim(),
                birthDate: document.getElementById("birthDate").value,
                gender: document.getElementById("gender").value
            };

            if (!/^09[0-9]{9}$/.test(updatedUser.phone)) {
                alert("شماره موبایل معتبر نیست.");
                return;
            }

            // دریافت آخرین اطلاعات کاربران
            users = FloraStorage.getUsers();

            // جلوگیری از ایمیل یا شماره موبایل تکراری
            const duplicateUser = users.find(item =>
                String(item.id) !== currentUserId &&
                (
                    item.email === updatedUser.email ||
                    item.phone === updatedUser.phone
                )
            );

            if (duplicateUser) {
                alert("این ایمیل یا شماره موبایل متعلق به حساب دیگری است.");
                return;
            }

            // به‌روزرسانی اطلاعات کاربر
            const updatedUsers = users.map(item =>
                String(item.id) === currentUserId ? updatedUser : item
            );

            FloraStorage.set("floraUsers", updatedUsers);

            // به‌روزرسانی اطلاعات کاربر فعلی
            user = updatedUser;

            alert("اطلاعات پروفایل با موفقیت به‌روزرسانی شد.");

        });
    }


    // =========================
    // خروج از حساب کاربری
    // =========================

    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", function () {

            const confirmLogout = confirm(
                "آیا مطمئن هستید که می‌خواهید از حساب خارج شوید؟"
            );

            if (confirmLogout) {

                // پاک کردن وضعیت ورود مشتری
                localStorage.removeItem("floraLoggedIn");
                localStorage.removeItem("floraCurrentUserId");

                // پاک کردن اطلاعات ورود قدیمی
                sessionStorage.removeItem("floraLoggedIn");
                sessionStorage.removeItem("floraCurrentUserId");

                alert("با موفقیت از حساب کاربری خارج شدید.");

                // بازگشت به صفحه اصلی فلورا
                window.location.href = "../../home.html";
            }
        });
    }

});
