// src/lib/upload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "../../uploads");

// Ensure upload directories exist
["avatars", "documents", "logos"].forEach((dir) => {
  const fullPath = path.join(uploadDir, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const type = req.uploadType || "documents";
    cb(null, path.join(uploadDir, type));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedImages = /jpeg|jpg|png|gif|webp/;
  const allowedDocs = /pdf|doc|docx|xls|xlsx|csv|txt/;
  const ext = path.extname(file.originalname).toLowerCase().slice(1);
  const mime = file.mimetype;

  if (req.uploadType === "avatars" || req.uploadType === "logos") {
    if (allowedImages.test(ext) && mime.startsWith("image/")) {
      return cb(null, true);
    }
    return cb(
      new Error(
        "Only image files (JPEG, PNG, GIF, WebP) are allowed for avatars",
      ),
    );
  }

  if (allowedImages.test(ext) || allowedDocs.test(ext)) {
    return cb(null, true);
  }
  cb(new Error("File type not allowed"));
};

const uploadAvatar = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const uploadDocument = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

// Middleware wrappers
function avatarUpload(req, res, next) {
  req.uploadType = "avatars";
  uploadAvatar.single("avatar")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: err.message });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}

function documentUpload(req, res, next) {
  req.uploadType = "documents";
  uploadDocument.array("files", 5)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: err.message });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}

function logoUpload(req, res, next) {
  req.uploadType = "logos";
  uploadAvatar.single("logo")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: err.message });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}

module.exports = { avatarUpload, documentUpload, logoUpload, uploadDir };
