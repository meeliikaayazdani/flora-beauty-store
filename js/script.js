

// افزودن محصول به سبد خرید
function addToCart(name, price) {
    let cart = JSON.parse(localStorage.getItem("floraCart")) || [];

    const existingProduct = cart.find(item => item.name === name);

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
cart.push({
    name: name,
    price: price,
    quantity: 1
});
    }

    localStorage.setItem("floraCart", JSON.stringify(cart));

    alert("محصول به سبد خرید اضافه شد 🌸");
}

// نمایش محصولات سبد خرید
function displayCart() {
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    if (!cartItems || !cartTotal) return;

    const cart = JSON.parse(localStorage.getItem("floraCart")) || [];

    cartItems.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>سبد خرید شما خالی است 🌸</p>";
        cartTotal.textContent = "۰ تومان";
        return;
    }

    cart.forEach((item, index) => {
        total += item.price * item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">
                <div>
                    <h3>${item.name}</h3>
                    <p>${item.price.toLocaleString("fa-IR")} تومان</p>
                    <p>تعداد: ${item.quantity}</p>
                </div>
                <div class="cart-actions">
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                    <button onclick="changeQuantity(${index}, -1)">-</button>
                    <button onclick="removeFromCart(${index})">حذف</button>
                </div>
            </div>
        `;
    });

    cartTotal.textContent = total.toLocaleString("fa-IR") + " تومان";
}

// تغییر تعداد محصول
function changeQuantity(index, amount) {
    let cart = JSON.parse(localStorage.getItem("floraCart")) || [];

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    localStorage.setItem("floraCart", JSON.stringify(cart));
    displayCart();
}

// حذف محصول
function removeFromCart(index) {
    let cart = JSON.parse(localStorage.getItem("floraCart")) || [];

    cart.splice(index, 1);

    localStorage.setItem("floraCart", JSON.stringify(cart));
    displayCart();
}

// اجرای خودکار در صفحه سبد خرید
document.addEventListener("DOMContentLoaded", displayCart);
// محاسبه مبلغ و ثبت سفارش
document.addEventListener("DOMContentLoaded", function () {

    const checkoutForm = document.getElementById("checkoutForm");

    if (!checkoutForm) return;

    const cart = JSON.parse(localStorage.getItem("floraCart")) || [];

    const total = cart.reduce((sum, item) => {
        return sum + (Number(item.price) * Number(item.quantity));
    }, 0);

    document.getElementById("checkoutTotal").textContent =
        total.toLocaleString("fa-IR") + " تومان";

    checkoutForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (cart.length === 0) {
            alert("سبد خرید شما خالی است!");
            window.location.href = "products.html";
            return;
        }

        const order = {
            id: Date.now(),
            name: document.getElementById("customerName").value,
            phone: document.getElementById("customerPhone").value,
            province: document.getElementById("province").value,
            city: document.getElementById("city").value,
            address: document.getElementById("address").value,
            postalCode: document.getElementById("postalCode").value,
            payment: document.querySelector('input[name="payment"]:checked').value,
            items: cart,
            total: total,
            date: new Date().toLocaleDateString("fa-IR"),
            status: "در حال بررسی"
        };

        const orders = JSON.parse(localStorage.getItem("floraOrders")) || [];

        orders.push(order);

        localStorage.setItem("floraOrders", JSON.stringify(orders));
        localStorage.removeItem("floraCart");

        alert("سفارش شما با موفقیت ثبت شد 🌷");

        window.location.href = "orders.html";
    });

});
// نمایش سفارش‌های ثبت‌شده
function displayOrders() {
    const ordersList = document.getElementById("ordersList");

    if (!ordersList) return;

    const orders = JSON.parse(localStorage.getItem("floraOrders")) || [];

    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-cart">
                <h3>هنوز سفارشی ثبت نکرده‌اید 🌸</h3>
                <a href="products.html" class="back-link">
                    مشاهده محصولات
                </a>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <h3>سفارش شماره ${order.id}</h3>
            <p>تاریخ: ${order.date}</p>
            <p>نام مشتری: ${order.name}</p>
            <p>شماره تماس: ${order.phone}</p>
            <p>مبلغ کل: ${Number(order.total).toLocaleString("fa-IR")} تومان</p>
            <p>روش پرداخت: ${order.payment === "online" ? "پرداخت اینترنتی (نمایشی)" : "پرداخت در محل"}</p>
            <p>وضعیت: ${order.status}</p>

            <h4>محصولات سفارش:</h4>

            ${order.items.map(item => `
                <p>${item.name} × ${item.quantity}</p>
            `).join("")}
        </div>
    `).join("");
}
document.addEventListener("DOMContentLoaded", displayOrders);

// اطلاعات محصولات
const floraProducts = {
    "کانسیلر": {
        image: "💄",
        description: "کانسیلر برای پوشش تیرگی و لک‌های پوست",
        price: 445000,
        category: "face"
    },
    "تینت ژله ای": {
        image: "🌸",
        description: "تینت ژله‌ای با بافت سبک و رنگ طبیعی",
        price: 438450,
        category: "lips"
    },
    "ریمل": {
        image: "👁️",
        description: "ریمل برای افزایش حجم و زیبایی مژه‌ها",
        price: 376000,
        category: "eyes"
    },
    "شوینده صورت": {
        image: "🧴",
        description: "شوینده ملایم برای پاکسازی روزانه پوست",
        price: 320000,
        category: "skincare"
    },
    "ضد آفتاب": {
        image: "☀️",
        description: "ضد آفتاب برای محافظت روزانه از پوست",
        price: 480000,
        category: "skincare"
    },
    "آبرسان": {
        image: "💧",
        description: "کرم آبرسان برای حفظ رطوبت پوست",
        price: 395000,
        category: "skincare"
    },
    "شامپو مو": {
        image: "🧴",
        description: "شامپو برای پاکسازی و مراقبت از مو",
        price: 285000,
        category: "haircare"
    },
    "ماسک مو": {
        image: "🫧",
        description: "ماسک مو برای نرمی و مراقبت از ساقه مو",
        price: 340000,
        category: "haircare"
    }
};
// رفتن به صفحه جزئیات محصول
function openProduct(name) {
    localStorage.setItem("selectedProduct", name);
    window.location.href = "product.html";
}

// نمایش جزئیات محصول
document.addEventListener("DOMContentLoaded", function () {
    const nameElement = document.getElementById("detailName");

    if (!nameElement) return;

    const name = localStorage.getItem("selectedProduct");
    const product = floraProducts[name];

    if (!product) {
        nameElement.textContent = "محصول پیدا نشد";
        return;
    }

    document.getElementById("detailImage").textContent = product.image;
    nameElement.textContent = name;
    document.getElementById("detailDescription").textContent = product.description;
    document.getElementById("detailPrice").textContent =
        product.price.toLocaleString("fa-IR") + " تومان";

    document.getElementById("detailAddButton").onclick = function () {
        addToCart(name, product.price);
    };
});
// جستجو و فیلتر دسته‌بندی محصولات
document.addEventListener("DOMContentLoaded", function () {

    const products = [
        { element: document.getElementById("u70"), name: "کانسیلر", category: "face" },
        { element: document.getElementById("u79"), name: "تینت ژله ای", category: "lips" },
        { element: document.getElementById("u88"), name: "ریمل", category: "eyes" },
        { element: document.getElementById("u100"), name: "شوینده صورت", category: "skincare" },
        { element: document.getElementById("u101"), name: "ضد آفتاب", category: "skincare" },
        { element: document.getElementById("u102"), name: "آبرسان", category: "skincare" },
        { element: document.getElementById("u103"), name: "شامپو مو", category: "haircare" },
        { element: document.getElementById("u104"), name: "ماسک مو", category: "haircare" }
    ];

    const searchInput = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");

    function filterProducts() {

        const query = searchInput.value.trim().toLowerCase();
        const category = categoryFilter.value;

        products.forEach(function (product) {

            if (!product.element) return;

            const matchesSearch = product.name.toLowerCase().includes(query);

            const matchesCategory =
                category === "all" || product.category === category;

            product.element.style.display =
                matchesSearch && matchesCategory ? "" : "none";

        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterProducts);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", filterProducts);
    }

});