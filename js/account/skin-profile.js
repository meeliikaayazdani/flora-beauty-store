
import FloraStorage from "../common/storage.js";

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("skinProfileForm");

    const steps = Array.from(
        document.querySelectorAll(".quiz-step")
    );

    const nextButton = document.getElementById("nextStep");
    const previousButton = document.getElementById("previousStep");

    const navigation = document.getElementById("quizNavigation");

    const resultSection = document.getElementById("skinResult");
    const resultSummary = document.getElementById("skinResultSummary");

    const progressFill = document.getElementById("progressFill");
    const progressPercent = document.getElementById("progressPercent");
    const progressTrack = document.getElementById("progressTrack");
    const stepLabel = document.getElementById("stepLabel");

    const saveButton = document.getElementById("saveSkinProfile");

    const totalSteps = steps.length;

    let currentStep = 1;

    // =========================
    // ساخت خودکار دکمه ویرایش
    // =========================

    let editButton = document.getElementById("editSkinProfile");

    if (!editButton && saveButton) {

        editButton = document.createElement("button");

        editButton.type = "button";
        editButton.id = "editSkinProfile";
        editButton.textContent = "ویرایش پاسخ‌ها";

        saveButton.insertAdjacentElement(
            "beforebegin",
            editButton
        );

        editButton.style.marginInlineEnd = "10px";

    }

    // =========================
    // بررسی ورود کاربر
    // =========================

    if (localStorage.getItem("floraLoggedIn") !== "true") {

        alert("برای تکمیل پروفایل پوستی ابتدا وارد حساب خود شوید.");

        window.location.href = "login.html";
        return;
    }

    const currentUserId = localStorage.getItem("floraCurrentUserId");

    let users = FloraStorage.getUsers();

    let currentUser = users.find(user =>
        String(user.id) === currentUserId
    );

    if (!currentUser) {

        localStorage.removeItem("floraLoggedIn");
        localStorage.removeItem("floraCurrentUserId");

        sessionStorage.removeItem("floraLoggedIn");
        sessionStorage.removeItem("floraCurrentUserId");

        alert("حساب کاربری پیدا نشد.");

        window.location.href = "login.html";
        return;
    }

    // =========================
    // پاسخ‌های قبلی کاربر
    // =========================

    const savedProfile = currentUser.skinProfile || {};

    // =========================
    // نمایش مراحل
    // =========================

    function showStep(stepNumber) {

        currentStep = stepNumber;

        steps.forEach(step => {

            const isActive =
                Number(step.dataset.step) === currentStep;

            step.hidden = !isActive;
            step.classList.toggle("active", isActive);

        });

        resultSection.hidden = true;
        navigation.hidden = false;

        previousButton.disabled = currentStep === 1;

        nextButton.hidden = false;

        nextButton.textContent =
            currentStep === totalSteps
                ? "مشاهده نتیجه"
                : "ادامه";

        const percentage = Math.round(
            (currentStep / totalSteps) * 100
        );

        stepLabel.textContent =
            `مرحله ${currentStep} از ${totalSteps}`;

        progressPercent.textContent = `${percentage}٪`;

        progressFill.style.width = `${percentage}%`;

        progressTrack.setAttribute(
            "aria-valuenow",
            percentage
        );

    }

    // =========================
    // اعتبارسنجی مراحل
    // =========================

    function validateStep(stepNumber) {

        const currentSection = steps.find(step =>
            Number(step.dataset.step) === stepNumber
        );

        if (!currentSection) return true;

        const requiredFields =
            currentSection.querySelectorAll("[required]");

        for (const field of requiredFields) {

            if (!field.checkValidity()) {

                field.reportValidity();
                return false;
            }

        }

        // بررسی دغدغه‌های پوستی
        if (stepNumber === 2) {

            const problems = currentSection.querySelectorAll(
                'input[name="skinProblems"]:checked'
            );

            if (problems.length === 0) {

                alert("لطفاً حداقل یک گزینه درباره وضعیت پوست خود انتخاب کنید.");
                return false;
            }
        }

        // بررسی اهداف مراقبتی
        if (stepNumber === 3) {

            const goals = currentSection.querySelectorAll(
                'input[name="skinGoals"]:checked'
            );

            if (goals.length === 0) {

                alert("لطفاً حداقل یک هدف مراقبتی انتخاب کنید.");
                return false;
            }
        }

        return true;
    }

    // =========================
    // دکمه ادامه و مشاهده نتیجه
    // =========================

    nextButton.addEventListener("click", function () {

        if (!validateStep(currentStep)) {
            return;
        }

        if (currentStep < totalSteps) {

            showStep(currentStep + 1);

        } else {

            showResult();

        }

    });

    // =========================
    // دکمه مرحله قبل
    // =========================

    previousButton.addEventListener("click", function () {

        if (currentStep > 1) {

            showStep(currentStep - 1);

        }

    });

    // =========================
    // مدیریت گزینه هیچ‌کدام
    // =========================

    function handleNoneOption(groupName) {

        const noneOption = form.querySelector(
            `input[name="${groupName}"][value="none"]`
        );

        if (!noneOption) return;

        const otherOptions = Array.from(
            form.querySelectorAll(`input[name="${groupName}"]`)
        ).filter(input => input !== noneOption);

        noneOption.addEventListener("change", function () {

            if (noneOption.checked) {

                otherOptions.forEach(input => {
                    input.checked = false;
                });

            }

        });

        otherOptions.forEach(input => {

            input.addEventListener("change", function () {

                if (input.checked) {
                    noneOption.checked = false;
                }

            });

        });

    }

    handleNoneOption("skinProblems");
    handleNoneOption("currentProducts");

    // =========================
    // دریافت اطلاعات فرم
    // =========================

    function getFormData() {

        const data = {};

        const formData = new FormData(form);

        const multipleFields = [
            "skinProblems",
            "skinGoals",
            "currentProducts"
        ];

        formData.forEach((value, key) => {

            if (multipleFields.includes(key)) {

                if (!data[key]) {
                    data[key] = [];
                }

                data[key].push(value);

            } else {

                data[key] = value;

            }

        });

        multipleFields.forEach(key => {

            if (!data[key]) {
                data[key] = [];
            }

        });

        return data;
    }

    // =========================
    // بازیابی پاسخ‌های قبلی
    // =========================

    function loadSavedData() {

        Object.entries(savedProfile).forEach(([key, value]) => {

            const fields = form.querySelectorAll(`[name="${key}"]`);

            fields.forEach(field => {

                if (
                    field.type === "checkbox" ||
                    field.type === "radio"
                ) {

                    if (Array.isArray(value)) {

                        field.checked = value.includes(field.value);

                    } else {

                        field.checked = field.value === value;

                    }

                } else {

                    field.value = value ?? "";

                }

            });

        });

    }

    // =========================
    // ترجمه پاسخ‌ها
    // =========================

    const labels = {

        skinType: {
            normal: "معمولی",
            dry: "خشک",
            oily: "چرب",
            combination: "مختلط",
            sensitive: "حساس"
        },

        skinProblems: {
            acne: "جوش و آکنه",
            dark_spots: "لک و تیرگی",
            dryness: "خشکی و کم‌آبی",
            redness: "قرمزی و التهاب",
            pores: "منافذ قابل مشاهده",
            wrinkles: "چین‌وچروک",
            dullness: "کدری پوست",
            blackheads: "جوش سرسیاه",
            none: "دغدغه خاصی ندارم"
        },

        skinGoals: {
            hydration: "آبرسانی",
            acne_control: "کنترل جوش",
            brightening: "شفافیت پوست",
            anti_aging: "مراقبت ضدچروک",
            skin_barrier: "تقویت سد دفاعی",
            skin_health: "سلامت پوست"
        },

        routineLevel: {
            beginner: "تازه می‌خواهم شروع کنم",
            basic: "روتین ساده",
            regular: "روتین منظم",
            advanced: "روتین تخصصی"
        },

        currentProducts: {
            cleanser: "شوینده",
            moisturizer: "مرطوب‌کننده",
            sunscreen: "ضدآفتاب",
            serum: "سرم",
            toner: "تونر",
            exfoliator: "لایه‌بردار",
            none: "در حال حاضر محصولی استفاده نمی‌کنم"
        },

        productPreference: {
            natural: "ترکیبات طبیعی",
            dermatological: "درماتولوژیک",
            fragrance_free: "بدون عطر",
            lightweight: "بافت سبک",
            no_preference: "بدون محدودیت"
        },

        budget: {
            economical: "اقتصادی",
            medium: "متوسط",
            premium: "بالارده",
            no_limit: "بدون محدودیت مشخص"
        }

    };

    function translateValue(key, value) {

        if (Array.isArray(value)) {

            if (value.length === 0) {
                return "انتخاب نشده";
            }

            return value.map(item =>
                labels[key]?.[item] || item
            ).join("، ");

        }

        return labels[key]?.[value] || value || "انتخاب نشده";

    }

    // =========================
    // ساخت خلاصه پاسخ‌ها
    // =========================

    function createResultSummary(data) {

        resultSummary.replaceChildren();

        const summaryItems = [

            ["نوع پوست", translateValue("skinType", data.skinType)],

            ["دغدغه‌های پوستی",
                translateValue("skinProblems", data.skinProblems)],

            ["اهداف مراقبتی",
                translateValue("skinGoals", data.skinGoals)],

            ["روتین فعلی",
                translateValue("routineLevel", data.routineLevel)],

            ["محصولات مصرفی",
                translateValue("currentProducts", data.currentProducts)],

            ["ترجیح محصول",
                translateValue("productPreference", data.productPreference)],

            ["بودجه",
                translateValue("budget", data.budget)],

            ["حساسیت",
                data.allergy === "yes" ? "دارد" : "ندارد"],

            ["توضیحات حساسیت",
                data.allergyDetails || "ثبت نشده"],

            ["توضیحات تکمیلی پوست",
                data.skinDescription || "ثبت نشده"]

        ];

        summaryItems.forEach(([title, value]) => {

            const item = document.createElement("div");
            item.className = "result-item";

            const heading = document.createElement("strong");
            heading.textContent = title;

            const description = document.createElement("p");
            description.textContent = value;

            item.append(heading, description);

            resultSummary.appendChild(item);

        });

    }

    // =========================
    // نمایش نتیجه نهایی
    // =========================

    function showResult() {

        const data = getFormData();

        createResultSummary(data);

        steps.forEach(step => {

            step.hidden = true;
            step.classList.remove("active");

        });

        resultSection.hidden = false;
        navigation.hidden = true;

        stepLabel.textContent = "تکمیل آزمون";

        progressPercent.textContent = "۱۰۰٪";

        progressFill.style.width = "100%";

        progressTrack.setAttribute(
            "aria-valuenow",
            "100"
        );

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }

    // =========================
    // دکمه ویرایش پاسخ‌ها
    // =========================

    if (editButton) {

        editButton.addEventListener("click", function () {

            showStep(1);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }

    // =========================
    // ذخیره پرونده پوستی
    // =========================

    function saveSkinProfile() {

        const data = getFormData();

        users = FloraStorage.getUsers();

        const userIndex = users.findIndex(user =>
            String(user.id) === currentUserId
        );

        if (userIndex === -1) {

            alert("حساب کاربری پیدا نشد.");
            return;
        }

        users[userIndex] = {

            ...users[userIndex],

            skinProfile: {

                ...data,

                updatedAt: new Date().toISOString()

            }

        };

        FloraStorage.set("floraUsers", users);

        currentUser = users[userIndex];

        alert("پرونده پوستی شما با موفقیت ذخیره شد.");

        window.location.href = "profile.html";

    }

    // =========================
    // ثبت نهایی فرم
    // =========================

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (resultSection.hidden) {
            return;
        }

        saveSkinProfile();

    });

    // =========================
    // شروع آزمون
    // =========================

    loadSavedData();

    showStep(1);

});
