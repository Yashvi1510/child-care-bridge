const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const BACKEND_URL = API_BASE_URL.replace(/\/api$/i, "");

export const getImageUrl = (imagePath) => {
    if (!imagePath) return "";

    const path = String(imagePath).trim();

    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("data:") ||
        path.startsWith("blob:")
    ) {
        return path;
    }

    let cleanPath = path.replace(/\\/g, "/");

    if (!cleanPath.startsWith("/")) {
        cleanPath = `/${cleanPath}`;
    }

    if (!cleanPath.startsWith("/uploads/")) {
        cleanPath = `/uploads${cleanPath}`;
    }

    return `${BACKEND_URL}${cleanPath}`;
};

export default getImageUrl;