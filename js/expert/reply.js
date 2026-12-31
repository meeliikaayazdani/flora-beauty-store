
import ConsultationStorage from "../common/consultation-storage.js";
import FloraStorage from "../common/storage.js";
import ProductStorage from "../common/product-storage.js";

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

// عناصر مربوط به محصولات
const productSearch = document.getElementById("productSearch");
const productCatalog = document.getElementById("productCatalog");
const selectedProductsContainer =
    document.getElementById("selectedProducts");

// نگهداری محصولات انتخاب‌شده
let selectedProducts = [];

// دریافت محصولات فروشگاه
const allProducts = ProductStorage.getAll();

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

// جلوگیری از اجرای کد HTML واردشده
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

    const subject =
        consultation.consultationSubject ||
        consultation.subject ||
        "";

    const message =
        consultation.consultationMessage ||
        consultation.message ||
        "";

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
            ${escapeHTML(getSubjectText(subject))}
        </p>

        <p>
            <strong>نوع پوست:</strong>
            ${escapeHTML(consultation.skinType)}
        </p>

        <p>
            <strong>توضیحات مشتری:</strong>
            ${escapeHTML(message || "توضیحی ثبت نشده است.")}
        </p>
    `;
}

// بررسی انتخاب بودن محصول
function isProductSelected(productName) {
    return selectedProducts.some(product =>
        product.name === productName
    );
}

// نمایش کاتالوگ محصولات
function displayProducts(products) {

    if (!products.length) {
        productCatalog.innerHTML = `
            <p>محصولی پیدا نشد 🌸</p>
        `;
        return;
    }

    productCatalog.innerHTML = products.map(product => {
        const selected = isProductSelected(product.name);

        return `
            <div class="product-option">

                <div class="product-option-info">

                    <span class="product-option-image">
                        ${escapeHTML(product.image)}
                    </span>

                    <div>
                        <h3>${escapeHTML(product.name)}</h3>

                        <p>
                            ${escapeHTML(product.description)}
                        </p>

                        <strong>
                            ${Number(product.price).toLocaleString("fa-IR")}
                            تومان
                        </strong>
                    </div>

                </div>

                <button
                    type="button"
                    class="select-product-btn"
                    data-product-name="${escapeHTML(product.name)}"
                    ${selected ? "disabled" : ""}
                >
                    ${selected ? "انتخاب شده ✓" : "افزودن محصول"}
                </button>

            </div>
        `;
    }).join("");
}

// نمایش محصولات انتخاب‌شده
function displaySelectedProducts() {

    if (!selectedProducts.length) {
        selectedProductsContainer.innerHTML = `
            <p>هنوز محصولی انتخاب نشده است.</p>
        `;
        return;
    }

    selectedProductsContainer.innerHTML =
        selectedProducts.map(product => `
            <div class="selected-product-item">

                <div>
                    <strong>
                        ${escapeHTML(product.image)}
                        ${escapeHTML(product.name)}
                    </strong>

                    <p>
                        ${Number(product.price).toLocaleString("fa-IR")}
                        تومان
                    </p>
                </div>

                <button
                    type="button"
                    class="remove-product-btn"
                    data-product-name="${escapeHTML(product.name)}"
                >
                    حذف
                </button>

            </div>
        `).join("");
}

// افزودن محصول به فهرست انتخاب‌شده
function addProduct(productName) {

    const product = ProductStorage.getByName(productName);

    if (!product) return;

    if (isProductSelected(productName)) return;

    // ذخیره یک نسخه از اطلاعات محصول
    selectedProducts.push({
        name: product.name,
        image: product.image,
        description: product.description,
        price: Number(product.price),
        category: product.category
    });

    displayProducts(getFilteredProducts());
    displaySelectedProducts();
}

// حذف محصول انتخاب‌شده
function removeProduct(productName) {

    selectedProducts = selectedProducts.filter(product =>
        product.name !== productName
    );

    displayProducts(getFilteredProducts());
    displaySelectedProducts();
}

// جستجوی محصولات
function getFilteredProducts() {

    const query = productSearch.value.trim().toLowerCase();

    return allProducts.filter(product =>
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
    );
}

// اجرای جستجو
productSearch.addEventListener("input", function () {
    displayProducts(getFilteredProducts());
});

// انتخاب محصول با کلیک
productCatalog.addEventListener("click", function (event) {

    const button = event.target.closest(".select-product-btn");

    if (!button || button.disabled) return;

    const productName = button.dataset.productName;

    addProduct(productName);
});

// حذف محصول با کلیک
selectedProductsContainer.addEventListener("click", function (event) {

    const button = event.target.closest(".remove-product-btn");

    if (!button) return;

    removeProduct(button.dataset.productName);
});

// نمایش کاتالوگ
displayProducts(allProducts);

// دریافت درخواست مشاوره
let consultation = ConsultationStorage.getById(consultationId);

if (!consultation) {

    requestSummary.innerHTML = `
        <p>درخواست موردنظر پیدا نشد.</p>
    `;

    replyForm.style.display = "none";

} else {

    showRequest(consultation);

    // نمایش اطلاعات ارزیابی قبلی
    assessmentInput.value = consultation.assessment || "";
    priorityInput.value = consultation.priority || "";
    opinionInput.value = consultation.expertOpinion || "";
    responseInput.value = consultation.expertResponse || "";

    
    // بازیابی محصولات پیشنهادی قبلی
    if (Array.isArray(consultation.suggestedProducts)) {

        selectedProducts = consultation.suggestedProducts
            .map(savedProduct => {

                const productName =
                    typeof savedProduct === "string"
                        ? savedProduct
                        : savedProduct?.name;

                if (!productName) return null;

                const currentProduct =
                    ProductStorage.getByName(productName);

                if (!currentProduct) {
                    // حفظ اطلاعات محصول ذخیره‌شده حتی اگر
                    // دیگر در کاتالوگ فعلی وجود نداشته باشد.
                    return typeof savedProduct === "object"
                        ? savedProduct
                        : null;
                }

                return {
                    ...currentProduct,
                    ...(
                        typeof savedProduct === "object"
                            ? savedProduct
                            : {}
                    )
                };
            })
            .filter(Boolean);
    }

    displayProducts(allProducts);
    displaySelectedProducts();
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

    if (
        !assessment ||
        !priority ||
        !expertOpinion ||
        !expertResponse
    ) {
        alert("لطفاً تمام قسمت‌ها را تکمیل کنید.");
        return;
    }

    // ثبت پاسخ و محصولات پیشنهادی
    const success = ConsultationStorage.answer(
        consultationId,
        expertResponse,
        selectedProducts
    );

    if (!success) {
        alert("ثبت پاسخ با خطا مواجه شد.");
        return;
    }

    // ذخیره ارزیابی تخصصی و اولویت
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

    alert("ارزیابی، پاسخ و محصولات پیشنهادی با موفقیت ثبت شدند 🌸");

    window.location.href = "dashboard.html";
});
