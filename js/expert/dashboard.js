
import ConsultationStorage from "../common/consultation-storage.js";
import FloraStorage from "../common/storage.js";

document.addEventListener("DOMContentLoaded", function () {
    // بررسی ورود کارشناس
    const expertLoggedIn =
        sessionStorage.getItem("floraExpertLoggedIn");

    if (expertLoggedIn !== "true") {

        alert("برای ورود به پنل کارشناس، ابتدا وارد حساب خود شوید.");

        window.location.href = "login.html";

        return;
    } 
    
    const consultationList =
        document.getElementById("consultationList");

    const totalRequests =
        document.getElementById("totalRequests");

    const pendingRequests =
        document.getElementById("pendingRequests");

    const reviewingRequests =
        document.getElementById("reviewingRequests");

    const answeredRequests =
        document.getElementById("answeredRequests");


    // جلوگیری از اجرای کد HTML ناخواسته
    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[char];
        });
    }


    function getSubjectName(subject) {

        const subjects = {
            acne: "درمان جوش و آکنه",
            dryness: "خشکی پوست",
            oiliness: "چربی پوست",
            sensitivity: "حساسیت پوستی",
            dark_spots: "لک و تیرگی",
            product_selection: "انتخاب محصول مناسب",
            other: "سایر موارد"
        };

        return subjects[subject] || "نامشخص";
    }


    function getSkinTypeName(skinType) {

        const types = {
            normal: "معمولی",
            dry: "خشک",
            oily: "چرب",
            combination: "مختلط",
            sensitive: "حساس",
            unknown: "نامشخص"
        };

        return types[skinType] || "نامشخص";
    }


    function getStatusName(status) {

        const statuses = {
            pending: "در انتظار بررسی",
            reviewing: "در حال بررسی",
            answered: "پاسخ داده شده",
            closed: "بسته شده"
        };

        return statuses[status] || "نامشخص";
    }


    function formatDate(date) {

        if (!date) return "نامشخص";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "نامشخص";
        }

        return parsedDate.toLocaleDateString("fa-IR");
    }


    // به‌روزرسانی آمار داشبورد
    function updateStatistics(consultations) {

        totalRequests.textContent = consultations.length;

        pendingRequests.textContent =
            consultations.filter(item => item.status === "pending").length;

        reviewingRequests.textContent =
            consultations.filter(item => item.status === "reviewing").length;

        answeredRequests.textContent =
            consultations.filter(item => item.status === "answered").length;
    }


    // نمایش درخواست‌ها
    function renderConsultations() {

        const consultations = ConsultationStorage.getAll();

        const users = FloraStorage.getUsers();

        updateStatistics(consultations);

        if (consultations.length === 0) {

            consultationList.innerHTML =
                "<p>هنوز هیچ درخواست مشاوره‌ای ثبت نشده است.</p>";

            return;
        }

        const sortedConsultations = [...consultations].sort((a, b) =>
            Number(b.id) - Number(a.id)
        );

        consultationList.innerHTML = sortedConsultations.map(item => {

            const customer = users.find(user =>
                String(user.id) === String(item.userId)
            );

            const customerName =
                item.customerName ||
                (customer
                    ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
                    : "مشتری");

            const customerEmail =
                item.customerEmail ||
                (customer ? customer.email : "ثبت نشده");

            const subject =
                item.subject || item.consultationSubject;

            const message =
                item.message || item.consultationMessage;

            const canOpenConversation =
                item.status === "answered" ||
                item.status === "closed";

            return `
                <article class="consultation-card"
                    data-id="${escapeHTML(item.id)}">

                    <h3>
                        درخواست شماره ${escapeHTML(item.id)}
                    </h3>

                    <p>
                        <strong>نام مشتری:</strong>
                        ${escapeHTML(customerName)}
                    </p>

                    <p>
                        <strong>ایمیل:</strong>
                        ${escapeHTML(customerEmail)}
                    </p>

                    <p>
                        <strong>موضوع:</strong>
                        ${escapeHTML(getSubjectName(subject))}
                    </p>

                    <p>
                        <strong>نوع پوست:</strong>
                        ${escapeHTML(getSkinTypeName(item.skinType))}
                    </p>

                    <p>
                        <strong>شرح مشکل:</strong>
                        ${escapeHTML(message)}
                    </p>

                    <p>
                        <strong>تاریخ ثبت:</strong>
                        ${escapeHTML(formatDate(item.createdAt))}
                    </p>

                    <p>
                        <strong>وضعیت:</strong>
                        ${escapeHTML(getStatusName(item.status))}
                    </p>

                    <a href="review.html?id=${encodeURIComponent(item.id)}">
                        <button type="button">
                            مشاهده و بررسی درخواست
                        </button>
                    </a>

                    ${
                        item.status === "pending"
                            ? `
                                <button
                                    type="button"
                                    class="start-review-btn"
                                    data-id="${escapeHTML(item.id)}">
                                    شروع بررسی درخواست
                                </button>
                            `
                            : ""
                    }

                    ${
                        canOpenConversation
                            ? `
                                <a href="conversation.html?id=${encodeURIComponent(item.id)}">
                                    <button type="button">
                                        مشاهده و پاسخ به پیام‌های مشتری
                                    </button>
                                </a>
                            `
                            : ""
                    }

                </article>

                <hr>
            `;

        }).join("");
    }


    // تغییر وضعیت درخواست
    consultationList.addEventListener("click", function (event) {

        const button = event.target.closest(".start-review-btn");

        if (!button) return;

        const consultationId = button.dataset.id;

        const result = ConsultationStorage.updateStatus(
            consultationId,
            "reviewing"
        );

        if (result) {

            alert("وضعیت درخواست به در حال بررسی تغییر کرد.");

            renderConsultations();

        } else {

            alert("تغییر وضعیت درخواست انجام نشد.");

        }

    });


    // اجرای اولیه
    renderConsultations();

});
