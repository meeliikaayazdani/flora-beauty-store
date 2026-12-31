
import ConsultationStorage from "../common/consultation-storage.js";

// دریافت عناصر صفحه
const conversationDetails = document.getElementById("conversationDetails");
const messagesList = document.getElementById("messagesList");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");

// دریافت شناسه درخواست از آدرس
const params = new URLSearchParams(window.location.search);
const consultationId = params.get("id");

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

// دریافت درخواست
function getConsultation() {
    return ConsultationStorage.getById(consultationId);
}

// نمایش اطلاعات درخواست
function renderDetails(consultation) {
    conversationDetails.innerHTML = `
        <p>
            <strong>نام مشتری:</strong>
            ${escapeHTML(consultation.customerName)}
        </p>

        <p>
            <strong>ایمیل مشتری:</strong>
            ${escapeHTML(consultation.customerEmail)}
        </p>

        <p>
            <strong>موضوع درخواست:</strong>
            ${escapeHTML(getSubjectName(
                consultation.subject ||
                consultation.consultationSubject
            ))}
        </p>

        <p>
            <strong>وضعیت درخواست:</strong>
            ${escapeHTML(consultation.status)}
        </p>
    `;
}

// نمایش تاریخچه مکالمه
function renderMessages() {
    const consultation = getConsultation();

    if (!consultation) return;

    const messages = ConsultationStorage.getMessages(consultationId);

    if (messages.length === 0) {
        messagesList.innerHTML = "<p>هنوز پیامی ثبت نشده است.</p>";
        return;
    }

    messagesList.innerHTML = messages.map(message => {

        const isCustomer = message.sender === "customer";

        return `
            <article class="message-item">
                <h3>
                    ${isCustomer ? "مشتری" : "کارشناس فلورا"}
                </h3>

                <p>${escapeHTML(message.text)}</p>

                <small>
                    ${escapeHTML(formatDate(message.createdAt))}
                </small>
            </article>
        `;
    }).join("");
}

// بررسی وجود درخواست
const consultation = getConsultation();

if (!consultation) {

    conversationDetails.innerHTML =
        "<p>درخواست موردنظر پیدا نشد.</p>";

    messagesList.innerHTML = "";
    messageForm.style.display = "none";

} else {

    renderDetails(consultation);
    renderMessages();

    // ارسال پاسخ جدید کارشناس
    messageForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const message = messageInput.value.trim();

        if (!message) {
            alert("لطفاً متن پاسخ را وارد کنید.");
            return;
        }

        const currentConsultation = getConsultation();

        if (!currentConsultation ||
            currentConsultation.status === "closed") {

            alert("این درخواست بسته شده و امکان ارسال پیام ندارد.");
            return;
        }

        const success = ConsultationStorage.addMessage(
            consultationId,
            "expert",
            message
        );

        if (!success) {
            alert("ارسال پاسخ با خطا مواجه شد.");
            return;
        }

        messageInput.value = "";

        renderMessages();

        alert("پاسخ شما با موفقیت ثبت شد.");
    });
}
