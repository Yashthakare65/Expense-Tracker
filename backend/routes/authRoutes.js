const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");

const {
  registerUser,
  loginUser,
  getUserInfo,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const cloudinary = require("../config/cloudinary");

// ---------- Upload Endpoint ----------
router.post("/upload-image", (req, res) => {
  upload.single("image")(req, res, async (err) => {
    if (err) {
      console.error("UPLOAD ERROR:", err.message);

      if (err.code === "UNSUPPORTED_IMAGE_FORMAT") {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "Image size must not exceed 5 MB.",
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || "Image upload failed.",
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
