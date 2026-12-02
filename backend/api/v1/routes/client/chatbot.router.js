const express = require("express");
const router = express.Router();

const chatbotController = require("../../controllers/client/chatbot.controllers");
const authMiddleware = require("../../../../middlewares/auth.middleware");

router.post("/chat", authMiddleware.optionalClientAuth, chatbotController.chat);
router.get(
  "/history",
  authMiddleware.optionalClientAuth,
  chatbotController.history,
);

module.exports = router;
