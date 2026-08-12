/**
 * Resolves full URL for uploaded assets and images.
 * Handles relative paths (/uploads/..), base64 data URIs, blob URLs, and external URLs.
 */
export const getImageUrl = (imagePath) => {
    if (!imagePath) return "";
    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://") ||
        imagePath.startsWith("data:") ||
        imagePath.startsWith("blob:")
    ) {
        return imagePath;
    }

    let cleanPath = String(imagePath).replace(/\\/g, "/").trim();
    if (!cleanPath.startsWith("/")) {
        cleanPath = `/${cleanPath}`;
    }
    if (!cleanPath.startsWith("/uploads/")) {
        cleanPath = `/uploads${cleanPath}`;
    }

    return `http://localhost:5000${cleanPath}`;
};

export default getImageUrl;

