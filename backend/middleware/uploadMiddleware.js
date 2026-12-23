const multer = require("multer");

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      return cb(null, true);
    }

    const receivedFormat = file.mimetype
      ? file.mimetype.split("/")[1].toUpperCase()
      : "UNKNOWN";

    const error = new Error(
      `${receivedFormat} image format is not supported. Please upload JPG, JPEG, PNG or WEBP.`,
    );

    error.code = "UNSUPPORTED_IMAGE_FORMAT";

    return cb(error);
  },
});

module.exports = upload;
