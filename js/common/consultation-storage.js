
import FloraStorage from "./storage.js";

const ConsultationStorage = {

    // دریافت تمام درخواست‌های مشاوره
    getAll() {
        const consultations = FloraStorage.get("floraConsultations");
        return Array.isArray(consultations) ? consultations : [];
    },

    // دریافت درخواست‌های یک مشتری
    getByUser(userId) {
        return this.getAll().filter(item =>
            String(item.userId) === String(userId)
        );
    },

    // دریافت درخواست با شناسه
    getById(consultationId) {
        return this.getAll().find(item =>
            String(item.id) === String(consultationId)
        ) || null;
    },

    // ثبت درخواست جدید
    add(data, userId) {
        const consultations = this.getAll();

        const newConsultation = {
            id: Date.now(),
            userId: userId,
            ...data,
            status: "pending",
            expertResponse: null,
            suggestedProducts: [],
            messages: [],
            createdAt: new Date().toISOString(),
            answeredAt: null
        };

        consultations.push(newConsultation);
        FloraStorage.set("floraConsultations", consultations);

        return newConsultation;
    },

    // ثبت پاسخ اولیه کارشناس
    answer(consultationId, response, products) {
        const consultations = this.getAll();

        const index = consultations.findIndex(item =>
            String(item.id) === String(consultationId)
        );

        if (index === -1) return false;

        const consultation = consultations[index];
        const answeredAt = new Date().toISOString();

        // ایجاد تاریخچه اولیه برای درخواست‌های قدیمی
        if (!Array.isArray(consultation.messages)) {
            consultation.messages = [];
        }

        // ذخیره پیام اولیه مشتری و پاسخ اولیه کارشناس
        if (consultation.messages.length === 0) {

            const customerMessage =
                consultation.consultationMessage ||
                consultation.message ||
                "";

            if (customerMessage) {
                consultation.messages.push({
                    id: `${consultation.id}-initial-customer`,
                    sender: "customer",
                    text: customerMessage,
                    createdAt: consultation.createdAt
                });
            }

            if (response) {
                consultation.messages.push({
                    id: `${consultation.id}-initial-expert`,
                    sender: "expert",
                    text: response,
                    createdAt: answeredAt
                });
            }
        }

        consultation.expertResponse = response;
        consultation.suggestedProducts = products;
        consultation.status = "answered";
        consultation.answeredAt = answeredAt;

        FloraStorage.set("floraConsultations", consultations);

        return true;
    },

    // دریافت پیام‌های یک درخواست
    getMessages(consultationId) {
        const consultation = this.getById(consultationId);

        if (!consultation || !Array.isArray(consultation.messages)) {
            return [];
        }

        return consultation.messages;
    },

    // ثبت پیام جدید مشتری یا کارشناس
    addMessage(consultationId, sender, message) {
        const consultations = this.getAll();

        const index = consultations.findIndex(item =>
            String(item.id) === String(consultationId)
        );

        if (index === -1) return false;

        if (!["customer", "expert"].includes(sender)) {
            return false;
        }

        const text = String(message ?? "").trim();

        if (!text) return false;

        if (!Array.isArray(consultations[index].messages)) {
            consultations[index].messages = [];
        }

        consultations[index].messages.push({
            id: Date.now(),
            sender: sender,
            text: text,
            createdAt: new Date().toISOString()
        });

        FloraStorage.set("floraConsultations", consultations);

        return true;
    },

    // تغییر وضعیت درخواست
    updateStatus(consultationId, status) {
        const consultations = this.getAll();

        const index = consultations.findIndex(item =>
            String(item.id) === String(consultationId)
        );

        if (index === -1) return false;

        const allowedStatuses = [
            "pending",
            "reviewing",
            "answered",
            "closed"
        ];

        if (!allowedStatuses.includes(status)) return false;

        consultations[index].status = status;

        FloraStorage.set("floraConsultations", consultations);

        return true;
    }
};

export default ConsultationStorage;
