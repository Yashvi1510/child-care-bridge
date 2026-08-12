import api from "./api";

const adminService = {
    // =====================================================
    // DASHBOARD & ANALYTICS
    // =====================================================
    getDashboard: async () => {
        const response = await api.get("/admin/dashboard");
        return response.data;
    },

    getReports: async () => {
        const response = await api.get("/admin/reports");
        return response.data;
    },

    // =====================================================
    // USER MANAGEMENT
    // =====================================================
    getUsers: async (params = {}) => {
        const response = await api.get("/admin/users", { params });
        return response.data;
    },

    getUserById: async (id) => {
        const response = await api.get(`/admin/users/${id}`);
        return response.data;
    },

    updateUserStatus: async (id, isActive) => {
        const response = await api.patch(`/admin/users/${id}/status`, { isActive });
        return response.data;
    },

    deleteUser: async (id) => {
        const response = await api.delete(`/admin/users/${id}`);
        return response.data;
    },

    // =====================================================
    // PROFESSIONAL MANAGEMENT & VERIFICATION
    // =====================================================
    getProfessionals: async (params = {}) => {
        const response = await api.get("/admin/professionals", { params });
        return response.data;
    },

    updateVerificationStatus: async (id, verificationStatus) => {
        const response = await api.patch(`/admin/users/${id}/verification`, {
            verificationStatus,
        });
        return response.data;
    },

    // =====================================================
    // PRODUCT MANAGEMENT
    // =====================================================
    getProducts: async (params = {}) => {
        const response = await api.get("/admin/products", { params });
        return response.data;
    },

    createProduct: async (data) => {
        const response = await api.post("/admin/products", data);
        return response.data;
    },

    updateProduct: async (id, data) => {
        const response = await api.put(`/admin/products/${id}`, data);
        return response.data;
    },

    deleteProduct: async (id) => {
        const response = await api.delete(`/admin/products/${id}`);
        return response.data;
    },

    // =====================================================
    // ORDER MANAGEMENT
    // =====================================================
    getOrders: async (params = {}) => {
        const response = await api.get("/admin/orders", { params });
        return response.data;
    },

    updateOrderStatus: async (id, status) => {
        const response = await api.patch(`/admin/orders/${id}/status`, { status });
        return response.data;
    },

    // =====================================================
    // APPOINTMENT MANAGEMENT
    // =====================================================
    getAppointments: async (params = {}) => {
        const response = await api.get("/admin/appointments", { params });
        return response.data;
    },

    updateAppointmentStatus: async (id, status) => {
        const response = await api.patch(`/admin/appointments/${id}/status`, { status });
        return response.data;
    },

    // =====================================================
    // CHILDREN PROFILES
    // =====================================================
    getChildren: async (params = {}) => {
        const response = await api.get("/admin/children", { params });
        return response.data;
    },

    // =====================================================
    // DONATIONS
    // =====================================================
    getDonations: async (params = {}) => {
        const response = await api.get("/admin/donations", { params });
        return response.data;
    },

    createDonation: async (data) => {
        const response = await api.post("/admin/donations", data);
        return response.data;
    },

    updateDonationStatus: async (id, status, allocatedTo) => {
        const response = await api.patch(`/admin/donations/${id}/status`, {
            status,
            allocatedTo,
        });
        return response.data;
    },

    // =====================================================
    // AI PRODUCT APPROVAL & ALIBABA IMPORTER
    // =====================================================
    searchAIProducts: async (data) => {
        const response = await api.post("/admin/ai-products/search", data);
        return response.data;
    },

    getAISuggestions: async (params = {}) => {
        const response = await api.get("/admin/ai-products", { params });
        return response.data;
    },

    getAISuggestionById: async (id) => {
        const response = await api.get(`/admin/ai-products/${id}`);
        return response.data;
    },

    updateAISuggestion: async (id, data) => {
        const response = await api.put(`/admin/ai-products/${id}`, data);
        return response.data;
    },

    approveAIProduct: async (id, data) => {
        const response = await api.put(`/admin/ai-products/${id}/approve`, data);
        return response.data;
    },

    rejectAIProduct: async (id, adminNotes = "") => {
        const response = await api.put(`/admin/ai-products/${id}/reject`, { adminNotes });
        return response.data;
    },

    deleteAISuggestion: async (id) => {
        const response = await api.delete(`/admin/ai-products/${id}`);
        return response.data;
    },

    triggerAIAutoUpdate: async () => {
        const response = await api.post("/admin/ai-products/auto-update");
        return response.data;
    },
};

export default adminService;
