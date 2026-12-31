
const floraProducts = {
    "کانسیلر": {
        name: "کانسیلر",
        image: "💄",
        description: "کانسیلر برای پوشش تیرگی و لک‌های پوست",
        price: 445000,
        category: "face"
    },

    "تینت ژله ای": {
        name: "تینت ژله ای",
        image: "🌸",
        description: "تینت ژله‌ای با بافت سبک و رنگ طبیعی",
        price: 438450,
        category: "lips"
    },

    "ریمل": {
        name: "ریمل",
        image: "👁️",
        description: "ریمل برای افزایش حجم و زیبایی مژه‌ها",
        price: 376000,
        category: "eyes"
    },

    "شوینده صورت": {
        name: "شوینده صورت",
        image: "🧴",
        description: "شوینده ملایم برای پاکسازی روزانه پوست",
        price: 320000,
        category: "skincare"
    },

    "ضد آفتاب": {
        name: "ضد آفتاب",
        image: "☀️",
        description: "ضد آفتاب برای محافظت روزانه از پوست",
        price: 480000,
        category: "skincare"
    },

    "آبرسان": {
        name: "آبرسان",
        image: "💧",
        description: "کرم آبرسان برای حفظ رطوبت پوست",
        price: 395000,
        category: "skincare"
    },

    "شامپو مو": {
        name: "شامپو مو",
        image: "🧴",
        description: "شامپو برای پاکسازی و مراقبت از مو",
        price: 285000,
        category: "haircare"
    },

    "ماسک مو": {
        name: "ماسک مو",
        image: "🫧",
        description: "ماسک مو برای نرمی و مراقبت از ساقه مو",
        price: 340000,
        category: "haircare"
    }
};

const ProductStorage = {

    getAll() {
        return Object.values(floraProducts);
    },

    getByName(name) {
        return floraProducts[name] || null;
    },

    getByCategory(category) {
        return this.getAll().filter(product =>
            product.category === category
        );
    }
};

export default ProductStorage;
