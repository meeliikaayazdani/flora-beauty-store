
import FloraStorage from "../common/storage.js";

document.addEventListener("DOMContentLoaded", function () {

    const profileForm = document.getElementById("profileForm");

    // بررسی وضعیت ورود
    if (sessionStorage.getItem("floraLoggedIn") !== "true") {
        alert("برای مشاهده پروفایل ابتدا وارد حساب کاربری شوید.");
        window.location.href = "login.html";
        return;
    }

    // دریافت شناسه کاربر واردشده
    const currentUserId = sessionStorage.getItem("floraCurrentUserId");

    // دریافت لیست کاربران
    const users = FloraStorage.getUsers();

    // پیدا کردن کاربر فعلی
    const user = users.find(item =>
        String(item.id) === currentUserId
    );

    if (!user) {
        sessionStorage.removeItem("floraLoggedIn");
        sessionStorage.removeItem("floraCurrentUserId");

        alert("اطلاعات حساب کاربری پیدا نشد.");
        window.location.href = "login.html";
        return;
    }

    // نمایش اطلاعات کاربر
    document.getElementById("firstName").value = user.firstName || "";
    document.getElementById("lastName").value = user.lastName || "";
    document.getElementById("email").value = user.email || "";
    document.getElementById("phone").value = user.phone || "";
    document.getElementById("birthDate").value = user.birthDate || "";
    document.getElementById("gender").value = user.gender || "";

    // ذخیره تغییرات پروفایل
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

        // جلوگیری از ایمیل یا شماره موبایل تکراری
        const duplicateUser = users.find(item =>
            item.id !== user.id &&
            (
                item.email === updatedUser.email ||
                item.phone === updatedUser.phone
            )
        );

        if (duplicateUser) {
            alert("این ایمیل یا شماره موبایل متعلق به حساب دیگری است.");
            return;
        }

        // جایگزینی اطلاعات کاربر در آرایه
        const updatedUsers = users.map(item =>
            item.id === user.id ? updatedUser : item
        );

        FloraStorage.set("floraUsers", updatedUsers);

        alert("اطلاعات پروفایل با موفقیت به‌روزرسانی شد.");

    });

    // خروج از حساب
    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", function () {

            const confirmLogout = confirm(
                "آیا مطمئن هستید که می‌خواهید از حساب خارج شوید؟"
            );

            if (confirmLogout) {

                sessionStorage.removeItem("floraLoggedIn");
                sessionStorage.removeItem("floraCurrentUserId");

                alert("با موفقیت از حساب کاربری خارج شدید.");

                window.location.href = "login.html";
            }
        });
    }

});
