import api from "./api";

const therapistService = {
    // Dashboard Stats
    getDashboardStats: async () => {
        const response = await api.get("/therapists/dashboard/stats");
        return response.data;
    },

    // Profile
    getProfile: async () => {
        const response = await api.get("/therapists/me");
        return response.data;
    },

    updateProfile: async (data) => {
        const response = await api.put("/therapists/me", data);
        return response.data;
    },

    // Verification Proof
    submitVerificationProof: async (formData) => {
        const isFormData = formData instanceof FormData;
        const response = await api.post("/therapists/verification/submit", formData, {
            headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
        });
        return response.data;
    },

    getVerificationStatus: async () => {
        const response = await api.get("/therapists/verification/status");
        return response.data;
    },

    uploadProofDocument: async (formData) => {
        const response = await api.post("/therapists/upload-proof", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    },

    // Appointments & Requests
    getAppointments: async (params = {}) => {
        const response = await api.get("/therapists/appointments", { params });
        return response.data;
    },

    updateAppointmentStatus: async (id, data) => {
        const response = await api.put(`/therapists/appointments/${id}/status`, data);
        return response.data;
    },

    // Schedule & Availability
    getAvailability: async () => {
        const response = await api.get("/therapists/availability");
        return response.data;
    },

    updateAvailability: async (data) => {
        const response = await api.put("/therapists/availability", data);
        return response.data;
    },

    // Children / Clients
    getChildren: async () => {
        const response = await api.get("/therapists/children");
        return response.data;
    },

    getChildDetails: async (childId) => {
        const response = await api.get(`/therapists/children/${childId}`);
        return response.data;
    },

    // Therapy Plans
    getTherapyPlans: async (params = {}) => {
        const response = await api.get("/therapists/therapy-plans", { params });
        return response.data;
    },

    createTherapyPlan: async (data) => {
        const response = await api.post("/therapists/therapy-plans", data);
        return response.data;
    },

    updateTherapyPlan: async (planId, data) => {
        const response = await api.put(`/therapists/therapy-plans/${planId}`, data);
        return response.data;
    },

    // Clinical Session Records
    getSessionRecords: async (params = {}) => {
        const response = await api.get("/therapists/sessions", { params });
        return response.data;
    },

    createSessionRecord: async (data) => {
        const response = await api.post("/therapists/sessions", data);
        return response.data;
    },

    // Child Progress
    getChildProgress: async (childId) => {
        const response = await api.get(`/therapists/progress/${childId}`);
        return response.data;
    },

    recordChildProgress: async (childId, data) => {
        const response = await api.post(`/therapists/progress/${childId}`, data);
        return response.data;
    },

    // Products & Recommendations
    getProducts: async (params = {}) => {
        const response = await api.get("/therapists/products", { params });
        return response.data;
    },

    recommendProduct: async (data) => {
        const response = await api.post("/therapists/products/recommend", data);
        return response.data;
    },

    getProductRecommendations: async (params = {}) => {
        const response = await api.get("/therapists/products/recommendations", { params });
        return response.data;
    },

    // Notifications
    getNotifications: async () => {
        const response = await api.get("/therapists/notifications");
        return response.data;
    },

    markNotificationRead: async (id) => {
        const response = await api.put(`/therapists/notifications/${id}/read`);
        return response.data;
    },
};

export default therapistService;
