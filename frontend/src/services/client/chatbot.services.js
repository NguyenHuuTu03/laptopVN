import { get, post } from "../../utils/request";

export const sendMessage = async (message, sessionId) => {
  const result = await post("/chatbot/chat", {
    message,
    sessionId,
  });

  return result;
};

export const getChatHistory = async (sessionId) => {
  const result = await get("/chatbot/history", {
    params: {
      sessionId,
    },
  });

  return result;
};
