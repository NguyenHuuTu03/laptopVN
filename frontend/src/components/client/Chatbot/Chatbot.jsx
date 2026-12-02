import { useEffect, useRef, useState } from "react";
import { Avatar, Button, Input, notification, Tooltip } from "antd";
import {
  CloseOutlined,
  MessageOutlined,
  ReloadOutlined,
  SendOutlined,
} from "@ant-design/icons";

import {
  sendMessage,
  getChatHistory,
} from "../../../services/client/chatbot.services";
import "./ChatBot.scss";
import { createSessionId, getSessionId } from "../../../helpers/session";
import { useSelector } from "react-redux";

const { TextArea } = Input;

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Xin chào! Mình là trợ lý tư vấn của LaptopVN.Mình có thể giúp gì cho bạn?",
};

function Chatbot() {
  const user = useSelector((state) => state.authReducer.client.user);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [sessionId, setSessionId] = useState(getSessionId);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Tự động cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });

      inputRef.current?.focus();
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    let cancelled = false;

    const fetchHistory = async () => {
      setLoading(true);

      try {
        const response = await getChatHistory(sessionId);

        if (cancelled) return;

        if (response.code == 200) {
          const history = response.data;

          const validMessages = history.filter(
            (item) =>
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string",
          );

          setMessages(
            validMessages.length > 0 ? validMessages : [INITIAL_MESSAGE],
          );
        } else {
          notification.error({
            title: response.message || "Không thể lấy lịch sử trò chuyện.",
          });
        }
      } catch (error) {
        if (!cancelled) {
          console.log("Get chatbot history error:", error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchHistory();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // Gửi tin nhắn
  const handleSendMessage = async (value = input) => {
    const content = value.trim();

    if (!content || loading) return;

    const userMessage = {
      role: "user",
      content,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await sendMessage(content, sessionId);

      if (response.code == 200) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              typeof response.data === "string"
                ? response.data
                : "Mình chưa có câu trả lời cho câu hỏi này.",
          },
        ]);
      }
    } catch (error) {
      console.error("Chatbot error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error.response?.data?.message ||
            error.message ||
            "Xin lỗi, hệ thống tư vấn đang gặp sự cố. Bạn vui lòng thử lại sau nhé!",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Enter để gửi, Shift + Enter để xuống dòng
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  // Tạo cuộc trò chuyện mới
  const handleNewConversation = () => {
    if (loading) return;

    const newId = createSessionId();

    sessionStorage.setItem("laptopvn_chat", newId);

    setSessionId(newId);
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div className="chatbot">
      {/* NÚT MỞ CHATBOT */}
      {!isOpen && (
        <Tooltip title="Tư vấn cùng LaptopVN" placement="left">
          <Button
            type="primary"
            shape="circle"
            className="chatbot__launcher"
            icon={<MessageOutlined />}
            onClick={() => {
              setIsOpen(true);
            }}
            aria-label="Mở trợ lý LaptopVN"
          />
        </Tooltip>
      )}

      {/* KHUNG CHAT */}
      {isOpen && (
        <section className={`chatbot__panel `} aria-label="Trợ lý LaptopVN">
          {/* HEADER */}
          <header className="chatbot__header">
            <div className="chatbot__brand">
              <Avatar
                className="chatbot__brand-avatar"
                icon={<i className="fa-solid fa-robot" />}
              />

              <div>
                <div className="chatbot__brand-name">Trợ lý LaptopVN</div>

                <div className="chatbot__brand-status">
                  <span />
                  Tư vấn sản phẩm
                </div>
              </div>
            </div>

            <div className="chatbot__actions">
              <Tooltip title="Cuộc trò chuyện mới">
                <Button
                  type="text"
                  icon={<ReloadOutlined />}
                  onClick={handleNewConversation}
                  disabled={loading}
                  aria-label="Tạo cuộc trò chuyện mới"
                />
              </Tooltip>

              <Tooltip title="Đóng">
                <Button
                  type="text"
                  icon={<CloseOutlined />}
                  onClick={handleClose}
                  aria-label="Đóng chatbot"
                />
              </Tooltip>
            </div>
          </header>

          <>
            {/* KHU VỰC HIỂN THỊ TIN NHẮN */}
            <div className="chatbot__messages">
              {/* DANH SÁCH TIN NHẮN */}
              {loading && messages.length === 1 ? (
                <div className="chatbot__history-loading">
                  Đang tải lịch sử trò chuyện...
                </div>
              ) : (
                messages.map((item, index) => (
                  <div
                    key={`${item.role}-${index}`}
                    className={`chatbot__message chatbot__message--${item.role}`}
                  >
                    {item.role === "assistant" && (
                      <Avatar
                        size={30}
                        className="chatbot__message-avatar"
                        icon={<i className="fa-solid fa-robot"></i>}
                      />
                    )}

                    <div
                      className={[
                        "chatbot__bubble",
                        item.isError ? "chatbot__bubble--error" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <div className="chatbot__content">{item.content}</div>
                    </div>

                    {item.role === "user" && (
                      <Avatar
                        size={30}
                        className="chatbot__user-avatar"
                        src={user?.avatar}
                        icon={<i className="fa-solid fa-user"></i>}
                      />
                    )}
                  </div>
                ))
              )}

              {/* HIỆU ỨNG ĐANG PHẢN HỒI */}
              {loading && messages.length > 1 && (
                <div className="chatbot__message chatbot__message--assistant">
                  <Avatar
                    size={30}
                    className="chatbot__message-avatar"
                    icon={<i className="fa-solid fa-robot"></i>}
                  />

                  <div className="chatbot__typing">
                    <span />
                    <span />
                    <span />
                    <small>Đang suy nghĩ...</small>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* FOOTER - Ô NHẬP TIN NHẮN */}
            <footer className="chatbot__footer">
              <div className="chatbot__composer">
                <TextArea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Nhập câu hỏi của bạn..."
                  autoSize={{
                    minRows: 1,
                    maxRows: 4,
                  }}
                  maxLength={2000}
                  disabled={loading}
                />

                <Button
                  type="primary"
                  className="chatbot__send"
                  icon={<SendOutlined />}
                  onClick={() => handleSendMessage()}
                  disabled={!input.trim() || loading}
                  aria-label="Gửi tin nhắn"
                />
              </div>
            </footer>
          </>
        </section>
      )}
    </div>
  );
}

export default Chatbot;
