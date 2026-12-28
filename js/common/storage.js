
const FloraStorage = {

    get(key) {
        const data = localStorage.getItem(key);

        if (!data) return null;

        try {
            return JSON.parse(data);
        } catch (error) {
            console.error("خطا در خواندن اطلاعات:", error);
            return null;
        }
    },

    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    has(key) {
        return localStorage.getItem(key) !== null;
    },

    // دریافت و یکپارچه‌سازی کاربران
    getUsers() {

        let users = this.get("floraUsers");

        if (!Array.isArray(users)) {
            users = [];
        }

        // انتقال حساب قدیمی به لیست اصلی، در صورت نیاز
        const oldUser = this.get("floraUser");

        if (oldUser) {

            const alreadyExists = users.some(user =>
                user.id === oldUser.id ||
                user.email === oldUser.email ||
                user.phone === oldUser.phone
            );

            if (!alreadyExists) {
                users.push({
                    ...oldUser
                });
            }

            // حذف کلید قدیمی بعد از انتقال یا اطمینان از وجود حساب
            this.remove("floraUser");
        }

        // شماره‌گذاری کاربران از ۱
        users = users.map((user, index) => ({
            ...user,
            userNumber: index + 1
        }));

        this.set("floraUsers", users);

        return users;
    },

    // اضافه کردن کاربر جدید
    addUser(user) {

        const users = this.getUsers();

        const newUser = {
            ...user,
            id: Date.now(),
            userNumber: users.length + 1
        };

        users.push(newUser);

        this.set("floraUsers", users);

        return newUser;
    },

    // پیدا کردن کاربر با ایمیل یا موبایل
    findUser(identifier) {

        const users = this.getUsers();

        return users.find(user =>
            user.email === identifier ||
            user.phone === identifier
        ) || null;
    }

};

export default FloraStorage;
