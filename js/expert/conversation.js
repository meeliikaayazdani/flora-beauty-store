
import ConsultationStorage from "../common/consultation-storage.js";
import FloraStorage from "../common/storage.js";

// دریافت عناصر صفحه
const conversationDetails = document.getElementById("conversationDetails");
const messagesList = document.getElementById("messagesList");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendMessageButton = document.getElementById("sendMessageButton");

// بررسی ورود کارشناس
const expertLoggedIn =
    sessionStorage.getItem("floraExpertLoggedIn");

if (expertLoggedIn !== "true") {
    alert("ابتدا وارد حساب کارشناس شوید.");
    window.location.href = "login.html";
}

// دریافت شناسه درخواست
const params = new URLSearchParams(window.location.search);
const consultationId = params.get("id");

// جلوگیری از اجرای HTML ناخواسته
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// تبدیل موضوع به فارسی
function getSubjectName(subject) {
    const subjects = {
        acne: "جوش و آکنه",
        dryness: "خشکی پوست",
        oiliness: "چربی پوست",
        sensitivity: "حساسیت پوست",
        dark_spots: "لک و تیرگی",
        product_selection: "انتخاب محصول",
        other: "سایر موارد"
    };

    return subjects[subject] || subject || "مشخص نشده";
}

// تبدیل تاریخ
function formatDate(date) {
    if (!date) return "نامشخص";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "نامشخص";
    }

    return parsedDate.toLocaleString("fa-IR");
}

// دریافت درخواست
function getConsultation() {
    return ConsultationStorage.getById(consultationId);
}

// نمایش اطلاعات درخواست
function renderDetails(consultation) {

    const users = FloraStorage.getUsers();

    const customer = users.find(user =>
        String(user.id) === String(consultation.userId)
    );

    const customerName =
        consultation.customerName ||
        (
            customer
                ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
                : "مشتری"
        );

    const subject =
        consultation.consultationSubject ||
        consultation.subject;

    const message =
        consultation.consultationMessage ||
        consultation.message;

    conversationDetails.innerHTML = `
        <p>
            <strong>نام مشتری:</strong>
            ${escapeHTML(customerName)}
        </p>

        <p>
            <strong>موضوع درخواست:</strong>
            ${escapeHTML(getSubjectName(subject))}
        </p>

        <p>
            <strong>شرح درخواست:</strong>
            ${escapeHTML(message || "ثبت نشده")}
        </p>

        <p>
            <strong>تاریخ ثبت:</strong>
            ${escapeHTML(formatDate(consultation.createdAt))}
        </p>
    `;
}

// نمایش تاریخچه پیام‌ها
function renderMessages() {

    const messages = ConsultationStorage.getMessages(consultationId);

    if (messages.length === 0) {
        messagesList.innerHTML =
            "<p>هنوز پیامی ثبت نشده است.</p>";
        return;
    }

    messagesList.innerHTML = messages.map(message => {

        const isExpert = message.sender === "expert";

        return `
            <article class="message-item ${
                isExpert ? "expert-message" : "customer-message"
            }">

                <h3>
                    ${isExpert ? "کارشناس فلورا" : "مشتری"}
                </h3>

                <p>${escapeHTML(message.text)}</p>

                <small>
                    ${escapeHTML(formatDate(message.createdAt))}
                </small>

            </article>
        `;
    }).join("");
}

// فعال و غیرفعال کردن دکمه ارسال
messageInput.addEventListener("input", function () {
    sendMessageButton.disabled = !messageInput.value.trim();
});

// ارسال پیام با Enter
messageInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();

        if (messageInput.value.trim()) {
            messageForm.requestSubmit();
        }
    }
});

// دریافت درخواست
const consultation = getConsultation();

if (!consultation) {

    conversationDetails.innerHTML =
        "<p>درخواست موردنظر پیدا نشد.</p>";

    messagesList.innerHTML = "";
    messageForm.style.display = "none";

} else if (!["answered", "closed"].includes(consultation.status)) {

    renderDetails(consultation);

    messagesList.innerHTML =
        "<p>ابتدا باید پاسخ اولیه درخواست از طریق صفحه بررسی ثبت شود.</p>";

    messageForm.style.display = "none";

} else {

    renderDetails(consultation);
    renderMessages();

    // ارسال پاسخ کارشناس
    messageForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const message = messageInput.value.trim();

        if (!message) {
            alert("لطفاً متن پاسخ را وارد کنید.");
            return;
        }

        const success = ConsultationStorage.addMessage(
            consultationId,
            "expert",
            message
        );

        if (!success) {
            alert("ارسال پاسخ انجام نشد.");
            return;
        }

        messageInput.value = "";
        sendMessageButton.disabled = true;

        renderMessages();

        alert("پاسخ شما با موفقیت ثبت شد.");
    });
}
