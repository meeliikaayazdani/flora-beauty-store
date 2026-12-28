
import ConsultationStorage from "../common/consultation-storage.js";
import FloraStorage from "../common/storage.js";

// دریافت شناسه درخواست از آدرس صفحه
const params = new URLSearchParams(window.location.search);
const consultationId = params.get("id");

// دریافت عناصر HTML
const requestSummary = document.getElementById("requestSummary");
const replyForm = document.getElementById("expertReplyForm");

const assessmentInput = document.getElementById("assessment");
const priorityInput = document.getElementById("priority");
const opinionInput = document.getElementById("expertOpinion");
const responseInput = document.getElementById("expertResponse");

// تبدیل موضوع درخواست به فارسی
function getSubjectText(subject) {
    const subjects = {
        acne: "جوش و آکنه",
        dryness: "خشکی پوست",
        oiliness: "چربی پوست",
        sensitivity: "حساسیت پوست",
        dark_spots: "لک‌های پوستی",
        product_selection: "انتخاب محصول",
        other: "سایر موارد"
    };

    return subjects[subject] || subject || "مشخص نشده";
}

// جلوگیری از اجرای کد HTML واردشده توسط کاربر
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

// نمایش اطلاعات درخواست مشتری
function showRequest(consultation) {
    requestSummary.innerHTML = `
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
            ${escapeHTML(getSubjectText(consultation.consultationSubject))}
        </p>

        <p>
            <strong>نوع پوست:</strong>
            ${escapeHTML(consultation.skinType)}
        </p>

        <p>
            <strong>توضیحات مشتری:</strong>
            ${escapeHTML(consultation.consultationMessage)}
        </p>
    `;
}

// دریافت درخواست
let consultation = ConsultationStorage.getById(consultationId);

if (!consultation) {
    requestSummary.innerHTML = "<p>درخواست موردنظر پیدا نشد.</p>";
    replyForm.style.display = "none";

} else {
    showRequest(consultation);

    // نمایش اطلاعات قبلی در صورت وجود
    assessmentInput.value = consultation.assessment || "";
    priorityInput.value = consultation.priority || "";
    opinionInput.value = consultation.expertOpinion || "";
    responseInput.value = consultation.expertResponse || "";
}

// ثبت پاسخ کارشناس
replyForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!consultation) {
        alert("درخواست موردنظر پیدا نشد.");
        return;
    }

    const assessment = assessmentInput.value;
    const priority = priorityInput.value;
    const expertOpinion = opinionInput.value.trim();
    const expertResponse = responseInput.value.trim();

    if (!assessment || !priority || !expertOpinion || !expertResponse) {
        alert("لطفاً تمام قسمت‌ها را تکمیل کنید.");
        return;
    }

    // ذخیره پاسخ و تغییر وضعیت درخواست
    const success = ConsultationStorage.answer(
        consultationId,
        expertResponse,
        []
    );

    if (!success) {
        alert("ثبت پاسخ با خطا مواجه شد.");
        return;
    }

    // ذخیره ارزیابی تخصصی و اولویت درخواست
    const consultations = ConsultationStorage.getAll();

    const index = consultations.findIndex(item =>
        String(item.id) === String(consultationId)
    );

    if (index === -1) {
        alert("درخواست پیدا نشد.");
        return;
    }

    consultations[index].assessment = assessment;
    consultations[index].priority = priority;
    consultations[index].expertOpinion = expertOpinion;

    FloraStorage.set("floraConsultations", consultations);

    alert("ارزیابی و پاسخ کارشناس با موفقیت ثبت شد.");

    window.location.href = "dashboard.html";
});
