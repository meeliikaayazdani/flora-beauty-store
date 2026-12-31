
import FloraStorage from "../common/storage.js";
import ConsultationStorage from "../common/consultation-storage.js";

// دریافت عناصر صفحه
const consultationsList = document.getElementById("consultationsList");
const emptyMessage = document.getElementById("emptyMessage");

// بررسی ورود مشتری
const isLoggedIn = localStorage.getItem("floraLoggedIn") === "true";
const currentUserId = localStorage.getItem("floraCurrentUserId");

if (!isLoggedIn || !currentUserId) {
    window.location.href = "login.html";
}

// تبدیل وضعیت درخواست به فارسی
function getStatusName(status) {
    const statuses = {
        pending: "در انتظار بررسی",
        reviewing: "در حال بررسی",
        answered: "پاسخ داده شده",
        closed: "بسته شده"
    };

    return statuses[status] || "نامشخص";
}

// تبدیل موضوع درخواست به فارسی
function getSubjectName(subject) {
    const subjects = {
        acne: "جوش و آکنه",
        dryness: "خشکی پوست",
        oiliness: "چربی پوست",
        sensitivity: "حساسیت پوست",
        dark_spots: "لک و تیرگی",
        product_selection: "انتخاب محصول مناسب",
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

function renderSuggestedProducts(products) {

    if (!Array.isArray(products) || products.length === 0) {
        return `
            <div class="suggested-products">
                <h3>محصولات پیشنهادی کارشناس</h3>
                <p>برای این درخواست محصولی پیشنهاد نشده است.</p>
            </div>
        `;
    }

    return `
        <div class="suggested-products">

            <h3>محصولات پیشنهادی کارشناس</h3>

            <div class="suggested-products-list">

                ${products.map(product => {

                    const name = product.name || "محصول بدون نام";
                    const image = product.image || "🧴";
                    const description = product.description || "";
                    const price = Number(product.price);

                    return `
                        <div class="suggested-product-card">

                            <div class="suggested-product-image">
                                ${escapeHTML(image)}
                            </div>

                            <div class="suggested-product-info">

                                <h4>${escapeHTML(name)}</h4>

                                <p>${escapeHTML(description)}</p>

                                ${
                                    Number.isFinite(price)
                                    ? `<span class="suggested-product-price">
                                        ${price.toLocaleString("fa-IR")} تومان
                                       </span>`
                                    : ""
                                }

                            </div>

                        </div>
                    `;

                }).join("")}

            </div>

        </div>
    `;
}

// دریافت درخواست‌های مشتری واردشده
function getMyConsultations() {
    return ConsultationStorage.getByUser(currentUserId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// نمایش هر درخواست

function renderConsultation(consultation) {

    const hasAnswer = consultation.status === "answered" ||
                      consultation.status === "closed";

    return `
        <article class="consultation-card">

            <div class="consultation-card-header">
                <h2>
                    ${escapeHTML(
                        getSubjectName(
                            consultation.subject ||
                            consultation.consultationSubject
                        )
                    )}
                </h2>

                <span class="consultation-status">
                    ${escapeHTML(getStatusName(consultation.status))}
                </span>
            </div>

            <div class="consultation-details">

                <p>
                    <strong>شماره درخواست:</strong>
                    ${escapeHTML(consultation.id)}
                </p>

                <p>
                    <strong>نوع پوست:</strong>
                    ${escapeHTML(consultation.skinType || "ثبت نشده")}
                </p>

                <p>
                    <strong>شرح درخواست:</strong>
                    ${escapeHTML(
                        consultation.message ||
                        consultation.consultationMessage ||
                        "ثبت نشده"
                    )}
                </p>

                <p>
                    <strong>تاریخ ثبت:</strong>
                    ${escapeHTML(formatDate(consultation.createdAt))}
                </p>

            </div>

            ${
                hasAnswer
                ? `
                    <div class="expert-answer">

                        <h3>پاسخ کارشناس فلورا</h3>

                        <p>
                            <strong>نتیجه ارزیابی:</strong>
                            ${escapeHTML(consultation.assessment || "ثبت نشده")}
                        </p>

                        <p>
                            <strong>نظر تخصصی کارشناس:</strong>
                        </p>

                        <p>
                            ${escapeHTML(consultation.expertOpinion || "ثبت نشده")}
                        </p>

                        <p>
                            <strong>پاسخ نهایی به شما:</strong>
                        </p>

                        <p>
                            ${escapeHTML(consultation.expertResponse || "پاسخی ثبت نشده است.")}
                        </p>

                        ${renderSuggestedProducts(consultation.suggestedProducts)}

                        <p>
                            <strong>تاریخ پاسخ:</strong>
                            ${escapeHTML(formatDate(consultation.answeredAt))}
                        </p>

                        <a href="conversation.html?id=${encodeURIComponent(consultation.id)}">
                            پیگیری مکالمه
                        </a>

                    </div>
                `
                : `
                    <div class="waiting-answer">
                        <p>
                            درخواست شما ثبت شده است.
                            پس از بررسی توسط کارشناس، پاسخ در همین صفحه نمایش داده می‌شود.
                        </p>
                    </div>
                `
            }

        </article>
    `;
}


// نمایش درخواست‌ها
function loadConsultations() {

    const consultations = getMyConsultations();

    document.getElementById("loadingMessage")?.remove();

    if (consultations.length === 0) {
        consultationsList.innerHTML = "";
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    consultationsList.innerHTML = consultations
        .map(consultation => renderConsultation(consultation))
        .join("");
}

// دریافت اطلاعات مشتری
const users = FloraStorage.getUsers();

const currentUser = users.find(user =>
    String(user.id) === String(currentUserId)
);

if (currentUser) {
    loadConsultations();
} else {
    window.location.href = "login.html";
}
