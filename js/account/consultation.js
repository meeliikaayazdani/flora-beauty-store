
import FloraStorage from "../common/storage.js";
import ConsultationStorage from "../common/consultation-storage.js";

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("consultationForm");

    if (!form) return;

    // بررسی ورود مشتری
    const isLoggedIn =
        localStorage.getItem("floraLoggedIn") === "true";

    if (!isLoggedIn) {
        alert("برای ثبت درخواست مشاوره ابتدا وارد حساب کاربری خود شوید.");
        window.location.href = "login.html";
        return;
    }

    // دریافت شناسه مشتری
    const currentUserId =
        localStorage.getItem("floraCurrentUserId");

    // دریافت اطلاعات مشتری
    const users = FloraStorage.getUsers();

    const currentUser = users.find(user =>
        String(user.id) === String(currentUserId)
    );

    if (!currentUser) {

        localStorage.removeItem("floraLoggedIn");
        localStorage.removeItem("floraCurrentUserId");

        alert("اطلاعات حساب کاربری پیدا نشد. لطفاً دوباره وارد شوید.");

        window.location.href = "login.html";
        return;
    }

    // دریافت فیلدهای فرم
    const customerName =
        document.getElementById("customerName");

    const customerEmail =
        document.getElementById("customerEmail");

    const consultationSubject =
        document.getElementById("consultationSubject");

    const skinType =
        document.getElementById("skinType");

    const consultationMessage =
        document.getElementById("consultationMessage");

    const preferredContact =
        document.getElementById("preferredContact");

    // تکمیل خودکار اطلاعات مشتری
    if (customerName) {
        customerName.value =
            `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim();
    }

    if (customerEmail) {
        customerEmail.value = currentUser.email || "";
    }

    // ثبت درخواست مشاوره
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const data = {

            customerName: customerName.value.trim(),

            customerEmail: customerEmail.value.trim(),

            subject: consultationSubject.value,

            skinType: skinType.value,

            message: consultationMessage.value.trim(),

            preferredContact: preferredContact.value

        };

        // بررسی کامل بودن اطلاعات
        if (
            !data.customerName ||
            !data.customerEmail ||
            !data.subject ||
            !data.skinType ||
            !data.message ||
            !data.preferredContact
        ) {
            alert("لطفاً تمام قسمت‌های فرم را تکمیل کنید.");
            return;
        }

        // ذخیره درخواست
        const newConsultation = ConsultationStorage.add(
            data,
            currentUser.id
        );

        if (!newConsultation) {
            alert("ثبت درخواست با مشکل مواجه شد. دوباره تلاش کنید.");
            return;
        }

        alert("درخواست مشاوره شما با موفقیت ثبت شد.");

        // پاک کردن فرم
        form.reset();

        // نمایش مجدد اطلاعات مشتری
        customerName.value =
            `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim();

        customerEmail.value = currentUser.email || "";

    });

});
