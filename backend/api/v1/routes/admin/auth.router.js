const express = require("express");
const router = express.Router();
const controllers = require("../../controllers/admin/auth.controllers");
const authMiddleware = require("../../../../middlewares/auth.middleware");
const multer = require("multer");
const upload = multer();
const uploadMiddleware = require("../../../../middlewares/uploadToCloudinary");

router.post("/login", controllers.login);
router.post("/logout", controllers.logout);
router.get("/profile", authMiddleware.requireAdminAuth, controllers.profile);
router.patch(
  "/profile",
  authMiddleware.requireAdminAuth,
  upload.single("avatar"),
  uploadMiddleware.uploadSingle,
  controllers.updateProfile,
);
router.post("/forgot-password", controllers.forgotPassword);
router.post("/verify-otp", controllers.verifyOtp);
router.post("/reset-password", controllers.resetPassword);
module.exports = router;
