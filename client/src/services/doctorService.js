import api from "./api";

const doctorService = {
    // Dashboard Stats
    getDashboardStats: async () => {
        const response = await api.get("/doctors/dashboard/stats");
        return response.data;
    },

    // Profile
    getProfile: async () => {
        const response = await api.get("/doctors/me");
        return response.data;
    },

    updateProfile: async (data) => {
        const response = await api.put("/doctors/me", data);
        return response.data;
    },

    // Verification Proof
    submitVerificationProof: async (formData) => {
        const isFormData = formData instanceof FormData;
        const response = await api.post("/doctors/verification/submit", formData, {
            headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
        });
        return response.data;
    },

    getVerificationStatus: async () => {
        const response = await api.get("/doctors/verification/status");
        return response.data;
    },

    uploadProofDocument: async (formData) => {
        const response = await api.post("/doctors/upload-proof", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    },

    // Appointments
    getAppointments: async (params = {}) => {
        const response = await api.get("/doctors/appointments", { params });
        return response.data;
    },

    updateAppointmentStatus: async (id, data) => {
        const response = await api.put(`/doctors/appointments/${id}/status`, data);
        return response.data;
    },

    // Schedule & Availability
    getAvailability: async () => {
        const response = await api.get("/doctors/availability");
        return response.data;
    },

    updateAvailability: async (data) => {
        const response = await api.put("/doctors/availability", data);
        return response.data;
    },

    // Patient & Child Records
    getPatients: async () => {
        const response = await api.get("/doctors/patients");
        return response.data;
    },

    getPatientDetails: async (childId) => {
        const response = await api.get(`/doctors/patients/${childId}`);
        return response.data;
    },
};

export default doctorService;
