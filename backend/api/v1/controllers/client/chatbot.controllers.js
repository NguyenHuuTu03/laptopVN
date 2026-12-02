const chatbotServices = require("../../../../services/chatbot.services");
// [POST] /api/chatbot/chat
module.exports.chat = async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    if (!message) {
      return res.json({
        code: 400,
        message: "Vui lòng nhập nội dung tin nhắn!",
      });
    }
    if (message.length > 2000) {
      return res.json({
        code: 400,
        message: "Tin nhắn không được vượt quá 2000 ký tự!",
      });
    }

    const result = await chatbotServices.chat({
      message: message.trim(),
      sessionId: sessionId.trim(),
      userId: req.userId || null,
    });

    return res.json({
      code: 200,
      message: "Chat thành công!",
      data: result,
    });
  } catch (error) {
    console.log(error);

    res.json({
      code: 500,
      message: "Chatbot hiện không thể trả lời. Vui lòng thử lại.",
    });
  }
};

// [GET] /api/chatbot/history
module.exports.history = async (req, res) => {
  try {
    const { sessionId } = req.query;

    if (!sessionId) {
      return res.json({
        code: 400,
        message: "Thiếu sessionId!",
      });
    }

    const result = await chatbotServices.getHistory({
      sessionId,
      userId: req.userId || null,
    });

    return res.json({
      code: 200,
      message: "Lấy lịch sử trò chuyện thành công!",
      data: result,
    });
  } catch (error) {
    console.log(error);

    return res.json({
      code: 500,
      message: "Không thể lấy lịch sử trò chuyện!",
    });
  }
};
