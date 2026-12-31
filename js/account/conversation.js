
import ConsultationStorage from "../common/consultation-storage.js";

// دریافت عناصر صفحه
const conversationDetails = document.getElementById("conversationDetails");
const messagesList = document.getElementById("messagesList");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendMessageButton = document.getElementById("sendMessageButton");

// فعال و غیرفعال کردن دکمه ارسال
messageInput.addEventListener("input", function () {
    sendMessageButton.disabled = !messageInput.value.trim();
});

// ارسال پیام با Enter و خط جدید با Shift + Enter
messageInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();

        if (messageInput.value.trim()) {
            messageForm.requestSubmit();
        }
    }

});

// دریافت شناسه درخواست از آدرس صفحه
const params = new URLSearchParams(window.location.search);
const consultationId = params.get("id");

// بررسی ورود مشتری
const isLoggedIn = localStorage.getItem("floraLoggedIn") === "true";
const currentUserId = localStorage.getItem("floraCurrentUserId");

if (!isLoggedIn || !currentUserId) {
    window.location.href = "login.html";
}

// جلوگیری از اجرای کد HTML ناخواسته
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

// تبدیل موضوع درخواست به فارسی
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

// تبدیل زمان به فارسی
function formatDate(date) {
    if (!date) return "نامشخص";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "نامشخص";
    }

    return parsedDate.toLocaleString("fa-IR");
}

// دریافت درخواست و بررسی مالکیت آن
function getMyConsultation() {
    const consultation = ConsultationStorage.getById(consultationId);

    if (!consultation) return null;

    if (String(consultation.userId) !== String(currentUserId)) {
        return null;
    }

    return consultation;
}


// نمایش اطلاعات درخواست
function renderDetails(consultation) {

    const subject =
        consultation.subject ||
        consultation.consultationSubject ||
        "";

    const message =
        consultation.message ||
        consultation.consultationMessage ||
        "";

    conversationDetails.innerHTML = `
        <p>
            <strong>شماره درخواست:</strong>
            ${escapeHTML(consultation.id)}
        </p>

        <p>
            <strong>موضوع درخواست:</strong>
            ${escapeHTML(getSubjectName(subject))}
        </p>

        <p>
            <strong>توضیحات درخواست:</strong>
            ${escapeHTML(message || "توضیحی ثبت نشده است.")}
        </p>

        <p>
            <strong>تاریخ ثبت:</strong>
            ${escapeHTML(formatDate(consultation.createdAt))}
        </p>
    `;
}

// نمایش پیام‌ها
function renderMessages() {
    const consultation = getMyConsultation();

    if (!consultation) return;

    const messages = ConsultationStorage.getMessages(consultationId);

    if (messages.length === 0) {
        messagesList.innerHTML = "<p>هنوز پیامی ثبت نشده است.</p>";
        return;
    }

    messagesList.innerHTML = messages.map(message => {

        const isCustomer = message.sender === "customer";

        return `
    <article class="message-item ${isCustomer ? "customer-message" : "expert-message"}">
                <h3>
                    ${isCustomer ? "شما" : "کارشناس فلورا"}
                </h3>

                <p>${escapeHTML(message.text)}</p>

                <small>
                    ${escapeHTML(formatDate(message.createdAt))}
                </small>
            </article>
        `;
    }).join("");
}

// دریافت درخواست
const consultation = getMyConsultation();

if (!consultation) {

    conversationDetails.innerHTML =
        "<p>درخواست موردنظر پیدا نشد یا متعلق به حساب شما نیست.</p>";

    messagesList.innerHTML = "";
    messageForm.style.display = "none";

} else if (!["answered", "closed"].includes(consultation.status)) {

    renderDetails(consultation);

    messagesList.innerHTML =
        "<p>پس از پاسخ اولیه کارشناس، امکان پیگیری مکالمه فراهم می‌شود.</p>";

    messageForm.style.display = "none";

} else {

    renderDetails(consultation);
    renderMessages();

    // ارسال پیام جدید مشتری
    messageForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const message = messageInput.value.trim();

        if (!message) {
            alert("لطفاً متن پیام را وارد کنید.");
            return;
        }

        const success = ConsultationStorage.addMessage(
            consultationId,
            "customer",
            message
        );

        if (!success) {
            alert("ارسال پیام با خطا مواجه شد.");
            return;
        }

        messageInput.value = "";
        sendMessageButton.disabled = true;

        renderMessages();

        alert("پیام شما با موفقیت ثبت شد.");
    });
}
