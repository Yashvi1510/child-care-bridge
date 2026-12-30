import cloudinary from "../config/cloudinary.js";

const uploadBufferToCloudinary = (file, folder) => {
    return new Promise((resolve, reject) => {
        if (!file || !file.buffer) {
            return reject(new Error("No file buffer was provided."));
        }

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: `carebridge/${folder}`,
                resource_type: "auto",
                unique_filename: true,
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                if (!result || !result.secure_url) {
                    return reject(
                        new Error("Cloudinary did not return a secure URL.")
                    );
                }

                resolve(result.secure_url);
            }
        );

        uploadStream.end(file.buffer);
    });
};

export default uploadBufferToCloudinary;