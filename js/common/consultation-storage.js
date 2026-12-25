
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

            createdAt: new Date().toISOString(),
            answeredAt: null
        };

        consultations.push(newConsultation);

        FloraStorage.set("floraConsultations", consultations);

        return newConsultation;
    },

    // ذخیره پاسخ کارشناس
    answer(consultationId, response, products) {

        const consultations = this.getAll();

        const index = consultations.findIndex(item =>
            String(item.id) === String(consultationId)
        );

        if (index === -1) {
            return false;
        }

        consultations[index].expertResponse = response;

        consultations[index].suggestedProducts = products;

        consultations[index].status = "answered";

        consultations[index].answeredAt = new Date().toISOString();

        FloraStorage.set("floraConsultations", consultations);

        return true;
    },

    // تغییر وضعیت درخواست
    updateStatus(consultationId, status) {

        const consultations = this.getAll();

        const index = consultations.findIndex(item =>
            String(item.id) === String(consultationId)
        );

        if (index === -1) {
            return false;
        }

        const allowedStatuses = [
            "pending",
            "reviewing",
            "answered",
            "closed"
        ];

        if (!allowedStatuses.includes(status)) {
            return false;
        }

        consultations[index].status = status;

        FloraStorage.set("floraConsultations", consultations);

        return true;
    }

};

export default ConsultationStorage;
