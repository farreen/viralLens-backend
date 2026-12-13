import multer from "multer";
const storage = multer.memoryStorage();
export const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
    },
    fileFilter: (req, file, callback) => {
        if (file.mimetype !== "application/pdf" ||
            !file.originalname.toLowerCase().endsWith(".pdf")) {
            return callback(new Error("Only PDF files are allowed"));
        }
        callback(null, true);
    },
});
