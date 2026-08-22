import React, { useContext, useEffect, useRef, useState } from "react";

import axios from "axios";
import { toast } from "react-toastify";

import { AppContext } from "../context/AppContext";
import ReactMarkdown from "react-markdown";

const ConsultationChat = ({ consultationId, onClose }) => {
  const { backendUrl, token } = useContext(AppContext);

  const [messages, setMessages] = useState([]);

  const [message, setMessage] = useState("");

  const [isSending, setIsSending] = useState(false);

  const [consultationInteractionId, setConsultationInteractionId] =
    useState(null);

  const [chatExpired, setChatExpired] = useState(false);

  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isSending]);

  // Send consultation chat message
  const sendMessage = async (text = message) => {
    const trimmedMessage = text.trim();

    if (!trimmedMessage || isSending || chatExpired) {
      return;
    }

    // Add user message immediately
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: trimmedMessage,
      },
    ]);

    setMessage("");
    setIsSending(true);

    try {
      const body = {
        message: trimmedMessage,
      };

      // Follow-up interaction
      if (consultationInteractionId) {
        body.previousInteractionId = consultationInteractionId;
      }

      const response = await axios.post(
        `${backendUrl}/api/consultations/${consultationId}/chat`,
        body,
        {
          headers: {
            token,
          },
        },
      );

      const data = response.data;

      // Add AI response
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);

      // Store latest interaction ID
      setConsultationInteractionId(data.interactionId);
    } catch (error) {
      const data = error?.response?.data;

      console.error("Consultation chat error:", error);

      // Interaction expired / invalid
      if (data?.code === "INTERACTION_EXPIRED") {
        setChatExpired(true);

        toast.info(
          "Your consultation chat session has expired. Please restart the chat.",
        );

        return;
      }

      // Gemini rate limit
      if (data?.code === "AI_RATE_LIMIT") {
        toast.warning("AI is temporarily busy. Please try again in a moment.");

        return;
      }

      // Generic error
      toast.error(
        data?.message || "Something went wrong while processing your question.",
      );
    } finally {
      setIsSending(false);
    }
  };

  // Restart chat
  const restartChat = () => {
    setMessages([]);

    setConsultationInteractionId(null);

    setChatExpired(false);

    setMessage("");
  };

  // Suggested questions
  const suggestedQuestions = [
    "What was my diagnosis?",
    "What medicines were prescribed?",
    "Can you summarize my consultation?",
    "What did my medical reports show?",
  ];

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Chat Drawer */}
      <div className="absolute right-0 top-0 h-full w-full sm:w-[460px] bg-white shadow-2xl flex flex-col">
        {/* ================= HEADER ================= */}

        <div className="px-5 py-4 border-b bg-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* AI Icon */}
              <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center text-lg shrink-0">
                ✦
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-semibold text-lg text-gray-900">
                    AI Consultation Assistant
                  </h2>

                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    AI POWERED
                  </span>
                </div>

                <p className="text-sm text-gray-500 mt-0.5">
                  Your complete consultation
                </p>
              </div>
            </div>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition shrink-0"
            >
              ×
            </button>
          </div>

          {/* Consultation indicator */}

          <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border">
            <span className="text-sm">🩺</span>

            <div className="min-w-0">
              <p className="text-xs text-gray-500">Currently discussing</p>

              <p className="text-sm font-medium text-gray-700 truncate">
                This consultation
              </p>
            </div>
          </div>
        </div>

        {/* ================= MESSAGES ================= */}

        <div className="flex-1 overflow-y-auto px-5 py-6">
          {messages.length === 0 ? (
            /* Empty State */

            <div className="max-w-sm mx-auto text-center pt-10">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mb-5">
                ✦
              </div>

              <h3 className="text-lg font-semibold text-gray-900">
                Ask about your consultation
              </h3>

              <p className="text-sm text-gray-500 mt-2 leading-6">
                Ask our AI assistant about your diagnosis, medicines, symptoms,
                reports, or other consultation information.
              </p>

              {/* Suggested Questions */}

              <div className="mt-6 space-y-2 text-left">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
                  Try asking
                </p>

                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={isSending}
                    onClick={() => sendMessage(question)}
                    className="w-full text-left px-4 py-3 border rounded-xl text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Conversation */

            <div className="space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-6 ${
                      msg.role === "user"
                        ? "bg-black text-white rounded-br-md"
                        : "bg-gray-100 text-gray-800 rounded-bl-md"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => (
                            <p className="mb-2 last:mb-0">{children}</p>
                          ),

                          strong: ({ children }) => (
                            <strong className="font-semibold">
                              {children}
                            </strong>
                          ),

                          ul: ({ children }) => (
                            <ul className="list-disc ml-5 mb-2 space-y-1">
                              {children}
                            </ul>
                          ),

                          ol: ({ children }) => (
                            <ol className="list-decimal ml-5 mb-2 space-y-1">
                              {children}
                            </ol>
                          ),

                          li: ({ children }) => <li>{children}</li>,

                          h1: ({ children }) => (
                            <h1 className="text-lg font-semibold mb-2">
                              {children}
                            </h1>
                          ),

                          h2: ({ children }) => (
                            <h2 className="text-base font-semibold mb-2">
                              {children}
                            </h2>
                          ),

                          h3: ({ children }) => (
                            <h3 className="font-semibold mb-2">{children}</h3>
                          ),
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}

              {/* AI Loading */}

              {isSending && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-500 px-4 py-3 rounded-2xl rounded-bl-md">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">AI is thinking</span>

                      <span className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />

                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />

                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* ================= EXPIRED CHAT ================= */}

        {chatExpired && (
          <div className="border-t bg-gray-50 px-5 py-4">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">
                Chat session expired
              </p>

              <p className="text-xs text-gray-500 mt-1">
                Start a new consultation chat to continue asking questions.
              </p>

              <button
                type="button"
                onClick={restartChat}
                className="mt-3 px-4 py-2 bg-black text-white text-sm rounded-xl hover:bg-gray-800 transition"
              >
                Restart Chat
              </button>
            </div>
          </div>
        )}

        {/* ================= INPUT ================= */}

        {!chatExpired && (
          <div className="border-t bg-white p-4">
            <div className="border rounded-2xl px-3 py-2 focus-within:border-gray-400 transition">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  // Enter → send
                  // Shift + Enter → new line

                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();

                    sendMessage();
                  }
                }}
                placeholder="Ask anything about your consultation..."
                rows={2}
                disabled={isSending}
                className="w-full resize-none outline-none text-sm text-gray-800 placeholder:text-gray-400 disabled:opacity-60"
              />

              <div className="flex items-center justify-between gap-3 mt-2">
                <p className="text-[11px] text-gray-400 hidden sm:block">
                  AI answers are based on your consultation information.
                </p>

                <button
                  type="button"
                  onClick={() => sendMessage()}
                  disabled={!message.trim() || isSending}
                  className="ml-auto px-4 py-2 bg-black text-white text-sm rounded-xl hover:bg-gray-800 transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {isSending ? "Thinking..." : "Ask AI"}
                </button>
              </div>
            </div>

            <p className="text-[10px] text-gray-400 text-center mt-2">
              AI-generated information should not replace professional medical
              advice.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsultationChat;
