
import ConsultationStorage from "../common/consultation-storage.js";
import FloraStorage from "../common/storage.js";

document.addEventListener("DOMContentLoaded", function () {

    const customerInfo = document.getElementById("customerInfo");
    const requestInfo = document.getElementById("requestInfo");
    const skinProfileInfo = document.getElementById("skinProfileInfo");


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


    // ترجمه نوع پوست
    const skinTypeNames = {
        normal: "معمولی",
        dry: "خشک",
        oily: "چرب",
        combination: "مختلط",
        sensitive: "حساس",
        unknown: "نمی‌دانم"
    };


    // ترجمه مشکلات پوستی
    const skinProblemNames = {
        acne: "جوش و آکنه",
        pores: "منافذ باز پوست",
        wrinkles: "چین و چروک",
        blackheads: "جوش‌های سرسیاه",
        dryness: "خشکی پوست",
        redness: "قرمزی پوست",
        dark_spots: "لک و تیرگی",
        sensitivity: "حساسیت پوستی"
    };


    // ترجمه اهداف پوستی
    const skinGoalNames = {
        acne_control: "کنترل جوش و آکنه",
        brightening: "روشن و شفاف شدن پوست",
        anti_aging: "جوان‌سازی و جلوگیری از پیری پوست",
        hydration: "آبرسانی پوست",
        oil_control: "کنترل چربی پوست",
        pore_care: "مراقبت از منافذ پوست"
    };


    // ترجمه محصولات مورد استفاده
    const currentProductNames = {
        moisturizer: "مرطوب‌کننده",
        sunscreen: "ضدآفتاب",
        exfoliator: "لایه‌بردار",
        cleanser: "پاک‌کننده صورت",
        serum: "سرم پوستی",
        toner: "تونر",
        face_mask: "ماسک صورت",
        eye_cream: "کرم دور چشم"
    };


    // ترجمه ترجیح محصول
    const productPreferenceNames = {
        fragrance_free: "محصولات فاقد رایحه افزوده",
        natural: "محصولات با ترکیبات طبیعی",
        organic: "محصولات ارگانیک",
        affordable: "محصولات اقتصادی",
        premium: "محصولات باکیفیت و تخصصی"
    };


    // ترجمه بودجه
    const budgetNames = {
        economical: "اقتصادی",
        medium: "متوسط",
        high: "بالا",
        unlimited: "بدون محدودیت"
    };


    // ترجمه سطح روتین پوستی
    const routineLevelNames = {
        beginner: "مبتدی",
        intermediate: "متوسط",
        advanced: "پیشرفته"
    };


    // ترجمه نام فیلدها
    const fieldNames = {
        skinType: "نوع پوست",
        skinProblems: "مشکلات پوستی",
        skinGoals: "اهداف مراقبت از پوست",
        routineLevel: "سطح روتین پوستی",
        currentProducts: "محصولات مورد استفاده",
        productPreference: "ترجیح در انتخاب محصولات",
        budget: "بودجه موردنظر",
        allergy: "وجود حساسیت",
        allergyDetails: "توضیحات حساسیت",
        skinDescription: "توضیحات تکمیلی پوست",
        updatedAt: "آخرین زمان به‌روزرسانی"
    };


    // ترجمه مقادیر
    const valueNames = {

        yes: "بله",
        no: "خیر",

        ...skinTypeNames,
        ...skinProblemNames,
        ...skinGoalNames,
        ...currentProductNames,
        ...productPreferenceNames,
        ...budgetNames,
        ...routineLevelNames
    };


    // ترجمه موضوع مشاوره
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

        return subjects[subject] || subject || "نامشخص";
    }


    // ترجمه نوع پوست
    function getSkinTypeName(type) {

        return skinTypeNames[type] || type || "نامشخص";
    }


    // ترجمه روش ارتباط
    function getContactName(contact) {

        const contacts = {
            email: "ایمیل",
            phone: "تماس تلفنی",
            online: "گفت‌وگوی آنلاین"
        };

        return contacts[contact] || contact || "نامشخص";
    }


    // ترجمه وضعیت درخواست
    function getStatusName(status) {

        const statuses = {
            pending: "در انتظار بررسی",
            reviewing: "در حال بررسی",
            answered: "پاسخ داده شده",
            closed: "بسته شده"
        };

        return statuses[status] || status || "نامشخص";
    }


    // نمایش تاریخ به فارسی
    function formatDate(date) {

        if (!date) return "نامشخص";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "نامشخص";
        }

        return parsedDate.toLocaleString("fa-IR");
    }


    // ترجمه مقدارهای پروفایل
    function translateValue(value) {

        if (Array.isArray(value)) {

            if (value.length === 0) {
                return "موردی ثبت نشده است.";
            }

            return value.map(item =>
                translateValue(item)
            ).join("، ");
        }

        if (value === null || value === undefined || value === "") {
            return "ثبت نشده";
        }

        if (typeof value === "boolean") {
            return value ? "بله" : "خیر";
        }

        if (typeof value === "object") {
            return renderObject(value);
        }

        if (valueNames[value]) {
            return escapeHTML(valueNames[value]);
        }

        return escapeHTML(value);
    }


    // نمایش اطلاعات پروفایل پوستی
    function renderObject(object) {

        if (!object || typeof object !== "object") {
            return `<p>${translateValue(object)}</p>`;
        }

        if (Array.isArray(object)) {
            return `<p>${translateValue(object)}</p>`;
        }

        const entries = Object.entries(object);

        if (entries.length === 0) {
            return "<p>اطلاعاتی ثبت نشده است.</p>";
        }

        return `
            <div class="skin-profile-details">

                ${entries.map(([key, value]) => {

                    const label = fieldNames[key] || key;

                    let displayedValue;

                    if (key === "updatedAt") {
                        displayedValue = escapeHTML(formatDate(value));
                    } else {
                        displayedValue = translateValue(value);
                    }

                    return `
                        <div class="skin-profile-item">

                            <strong>${escapeHTML(label)}:</strong>

                            <span>${displayedValue}</span>

                        </div>
                    `;

                }).join("")}

            </div>
        `;
    }


    // دریافت شناسه درخواست از آدرس صفحه
    const params = new URLSearchParams(window.location.search);

    const consultationId = params.get("id");

    if (!consultationId) {

        customerInfo.innerHTML =
            "<p>شناسه درخواست مشخص نشده است.</p>";

        requestInfo.innerHTML = "";
        skinProfileInfo.innerHTML = "";

        return;
    }


    // دریافت درخواست مشاوره
const consultation =
    ConsultationStorage.getById(consultationId);

if (!consultation) {

    customerInfo.innerHTML =
        "<p>درخواست موردنظر پیدا نشد.</p>";

    requestInfo.innerHTML = "";
    skinProfileInfo.innerHTML = "";

    return;
}

// اتصال دکمه پاسخ‌گویی به صفحه ثبت پاسخ
const goToReplyButton = document.getElementById("goToReply");

if (goToReplyButton) {
    goToReplyButton.addEventListener("click", function () {

        window.location.href =
            `reply.html?id=${encodeURIComponent(consultation.id)}`;

    });
}

// اتصال دکمه ارجاع درخواست به صفحه مدیریت
const sendToManagementButton =
    document.getElementById("sendToManagement");

if (sendToManagementButton) {
    sendToManagementButton.addEventListener("click", function () {

        window.location.href =
            `management-request.html?id=${encodeURIComponent(consultation.id)}`;

    });
}

    // دریافت اطلاعات مشتری
    const users = FloraStorage.getUsers();

    const customer = users.find(user =>
        String(user.id) === String(consultation.userId)
    );

    if (!customer) {

        customerInfo.innerHTML =
            "<p>اطلاعات مشتری پیدا نشد.</p>";

        requestInfo.innerHTML = "";
        skinProfileInfo.innerHTML = "";

        return;
    }


    // نمایش اطلاعات مشتری
    customerInfo.innerHTML = `

        <p>
            <strong>نام و نام خانوادگی:</strong>
            ${escapeHTML(
                `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
                || consultation.customerName
                || "ثبت نشده"
            )}
        </p>

        <p>
            <strong>ایمیل:</strong>
            ${escapeHTML(customer.email || consultation.customerEmail || "ثبت نشده")}
        </p>

        <p>
            <strong>شماره تماس:</strong>
            ${escapeHTML(customer.phone || "ثبت نشده")}
        </p>

        <p>
            <strong>تاریخ تولد:</strong>
            ${escapeHTML(customer.birthDate || "ثبت نشده")}
        </p>

        <p>
            <strong>جنسیت:</strong>
            ${escapeHTML(customer.gender || "ثبت نشده")}
        </p>

    `;


    // نمایش اطلاعات درخواست مشاوره
    requestInfo.innerHTML = `

        <p>
            <strong>شماره درخواست:</strong>
            ${escapeHTML(consultation.id)}
        </p>

        <p>
            <strong>موضوع مشاوره:</strong>
            ${escapeHTML(getSubjectName(consultation.subject))}
        </p>

        <p>
            <strong>نوع پوست اعلام‌شده:</strong>
            ${escapeHTML(getSkinTypeName(consultation.skinType))}
        </p>

        <p>
            <strong>شرح مشکل:</strong>
            ${escapeHTML(consultation.message)}
        </p>

        <p>
            <strong>روش ارتباط ترجیحی:</strong>
            ${escapeHTML(getContactName(consultation.preferredContact))}
        </p>

        <p>
            <strong>تاریخ ثبت درخواست:</strong>
            ${escapeHTML(formatDate(consultation.createdAt))}
        </p>

        <p>
            <strong>وضعیت درخواست:</strong>
            ${escapeHTML(getStatusName(consultation.status))}
        </p>

    `;


    // نمایش پروفایل پوستی مشتری
    const skinProfile = customer.skinProfile;

    if (skinProfile) {

        skinProfileInfo.innerHTML =
            renderObject(skinProfile);

    } else {

        skinProfileInfo.innerHTML =
            "<p>مشتری هنوز پروفایل پوستی خود را تکمیل نکرده است.</p>";

    }

});
