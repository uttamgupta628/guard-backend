import cloudinary from "./Cloudinary";

export const uploadToCloudinary = (
  fileBuffer: Buffer,
  folder: string = "security-incidents"
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error("Cloudinary upload failed"));
        }
        resolve(result.secure_url); 
      }
    );
    stream.end(fileBuffer);
  });
};