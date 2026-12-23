const express = require("express");
const router = express.Router();
const multer = require("multer");
const {
  registerUser,
  loginUser,
  getUserInfo,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const cloudinary = require("../config/cloudinary");

// ---------- Multer Memory Storage ----------
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, JPG and PNG formats are allowed"), false);
    }
  },
});

// ---------- Upload Endpoint ----------
router.post("/upload-image", (req, res) => {
  upload.single("image")(req, res, async (err) => {
    if (err) {
      console.error("MULTER ERROR:", err);

      return res.status(400).json({
        message: "Multer rejected the upload",
        error: err.message,
      });
    }

    // console.log("File received by Multer:", req.file);

    if (!req.file) {
      return res.status(400).json({
        message: "No file received by backend",
      });
    }

    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "expense-tracker/profiles",
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        );

        stream.end(req.file.buffer);
      });

      return res.status(200).json({
        imageUrl: result.secure_url,
      });
    } catch (error) {
      console.error("CLOUDINARY ERROR:", error);

      return res.status(500).json({
        message: "Cloudinary upload failed",
        error: error.message,
      });
    }
  });
});

// ---------- Register Endpoint ----------
router.post("/register", registerUser);

// ---------- Login Endpoint ----------
router.post("/login", loginUser);

//--------Get User----------------
router.get("/getUser", protect, getUserInfo);

module.exports = router;
