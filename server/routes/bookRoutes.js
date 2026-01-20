const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const {
  uploadPDF,
  getBooks,
  getBookChapters,
} = require("../controllers/uploadController");
const { generateQuestions } = require("../controllers/questionController");

// Multer Config with validation
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "../uploads");
    // Ensure directory exists
    if (!require("fs").existsSync(uploadDir)) {
      require("fs").mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Sanitize filename
    const sanitized = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, Date.now() + "-" + sanitized);
  },
});

const fileFilter = (req, file, cb) => {
  // Only accept PDFs
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
});

// Routes
router.post("/upload", upload.single("pdf"), uploadPDF);
router.post(
  "/upload-story",
  require("../controllers/uploadController").uploadStory
);
router.get("/books", getBooks);
router.get("/books/:id/chapters", getBookChapters);
router.post("/generate-questions", generateQuestions);

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "FILE_TOO_LARGE") {
      return res.status(400).json({ message: "File too large (max 50MB)" });
    }
    return res.status(400).json({ message: error.message });
  } else if (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
