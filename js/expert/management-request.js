
import ConsultationStorage from "../common/consultation-storage.js";
import FloraStorage from "../common/storage.js";

// دریافت عناصر صفحه
const consultationInfo = document.getElementById("consultationInfo");
const requestForm = document.getElementById("managementRequestForm");

// دریافت شناسه درخواست از آدرس
const params = new URLSearchParams(window.location.search);
const consultationId = params.get("id");

// جلوگیری از نمایش کد HTML ناخواسته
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

// تبدیل نوع پوست به فارسی
function getSkinTypeName(type) {
    const types = {
        normal: "معمولی",
        dry: "خشک",
        oily: "چرب",
        combination: "مختلط",
        sensitive: "حساس",
        unknown: "نامشخص"
    };

    return types[type] || type || "مشخص نشده";
}

// دریافت درخواست مشتری
const consultation = ConsultationStorage.getById(consultationId);

// دریافت اطلاعات مشتری
let customer = null;

if (consultation) {
    const users = FloraStorage.getUsers();

    customer = users.find(user =>
        String(user.id) === String(consultation.userId)
    );
}

// نمایش اطلاعات درخواست
function renderConsultationInfo() {

    if (!consultation || !customer) {
        consultationInfo.innerHTML =
            "<p>درخواست یا اطلاعات مشتری پیدا نشد.</p>";

        requestForm.style.display = "none";
        return;
    }

    consultationInfo.innerHTML = `
        <p>
            <strong>شماره درخواست:</strong>
            ${escapeHTML(consultation.id)}
        </p>

        <p>
            <strong>نام مشتری:</strong>
            ${escapeHTML(
                consultation.customerName ||
                `${customer.firstName || ""} ${customer.lastName || ""}`
            )}
        </p>

        <p>
            <strong>ایمیل مشتری:</strong>
            ${escapeHTML(
                consultation.customerEmail || customer.email
            )}
        </p>

        <p>
            <strong>موضوع مشاوره:</strong>
            ${escapeHTML(getSubjectName(
                consultation.subject ||
                consultation.consultationSubject
            ))}
        </p>

        <p>
            <strong>نوع پوست:</strong>
            ${escapeHTML(getSkinTypeName(consultation.skinType))}
        </p>

        <p>
            <strong>توضیحات مشتری:</strong>
            ${escapeHTML(
                consultation.message ||
                consultation.consultationMessage
            )}
        </p>

        <p>
            <strong>نظر اولیه کارشناس:</strong>
            ${escapeHTML(consultation.expertOpinion || "ثبت نشده")}
        </p>
    `;
}

renderConsultationInfo();

// ارسال درخواست ارجاع به مدیریت
requestForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!consultation || !customer) {
        alert("اطلاعات درخواست مشتری در دسترس نیست.");
        return;
    }

    const referralRequests =
        JSON.parse(
            localStorage.getItem("floraManagementRequests") || "[]"
        );

    // جلوگیری از ارجاع تکراری یک درخواست
    const alreadySent = referralRequests.some(item =>
        String(item.consultationId) === String(consultationId)
    );

    if (alreadySent) {
        alert("این درخواست قبلاً برای مدیریت ارسال شده است.");
        return;
    }

    const newRequest = {

        id: Date.now(),

        consultationId: consultation.id,

        userId: consultation.userId,

        customerName:
            consultation.customerName ||
            `${customer.firstName || ""} ${customer.lastName || ""}`,

        customerEmail:
            consultation.customerEmail || customer.email,

        subject:
            consultation.subject ||
            consultation.consultationSubject,

        skinType: consultation.skinType,

        customerMessage:
            consultation.message ||
            consultation.consultationMessage,

        expertAssessment:
            document.getElementById("assessment").value,

        priority:
            document.getElementById("priority").value,

        expertOpinion:
            document.getElementById("expertOpinion").value.trim(),

        referralReason:
            document.getElementById("referralReason").value.trim(),

        createdAt: new Date().toISOString(),

        status: "pending"
    };

    referralRequests.push(newRequest);

    localStorage.setItem(
        "floraManagementRequests",
        JSON.stringify(referralRequests)
    );

    alert("درخواست با موفقیت برای مدیریت ثبت شد.");

    window.location.href = "dashboard.html";
});
