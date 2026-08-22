import React, { useContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import ReactMarkdown from "react-markdown";
const DocumentChat = ({ consultationId, file, onClose }) => {
  const { backendUrl, token } = useContext(AppContext);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [docInteractionId, setDocInteractionId] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [chatExpired, setChatExpired] = useState(false);

  const sendMessage = async (text = message) => {
    const userMessage = text.trim();

    if (!userMessage || isSending || chatExpired) {
      return;
    }

    // Add user message immediately
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setMessage("");
    setIsSending(true);

    try {
      const requestBody = {
        fileId: file._id,
        message: userMessage,
      };

      // Only send interaction ID for follow-up questions
      if (docInteractionId) {
        requestBody.previousInteractionId = docInteractionId;
      }

      const { data } = await axios.post(
        `${backendUrl}/api/consultations/${consultationId}/chat/document`,
        requestBody,
        {
          headers: {
            token,
          },
        },
      );

      if (data.success) {
        // Add AI response
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
          },
        ]);

        // Store the latest interaction ID
        setDocInteractionId(data.interactionId);
      } else {
        toast.error(data.message || "Failed to get AI response.");
      }
    } catch (error) {
      console.error("Document chat error:", error);

      const errorData = error.response?.data;

      // Interaction expired / invalid
      if (errorData?.code === "INTERACTION_EXPIRED") {
        setChatExpired(true);

        toast.warning(
          "Your document chat session has expired. Please restart the chat.",
        );

        return;
      }

      toast.error(errorData?.message || "Failed to get AI response.");
    } finally {
      setIsSending(false);
    }
  };

  const restartChat = () => {
    setMessages([]);
    setDocInteractionId(null);
    setChatExpired(false);
    setMessage("");
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="absolute right-0 top-0 h-full w-full sm:w-[460px] bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center text-lg shrink-0">
                ✦
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-lg text-gray-900">
                    AI Document Assistant
                  </h2>

                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    AI POWERED
                  </span>
                </div>

                <p className="text-sm text-gray-500 truncate mt-0.5">
                  {file?.fileName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition shrink-0"
            >
              ×
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border">
            <span className="text-sm">📄</span>

            <div className="min-w-0">
              <p className="text-xs text-gray-500">Currently chatting about</p>

              <p className="text-sm font-medium text-gray-700 truncate">
                {file?.documentType || "Medical Document"}
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {messages.length === 0 && !chatExpired ? (
            <div className="max-w-sm mx-auto text-center pt-10">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mb-5">
                ✦
              </div>

              <h3 className="text-lg font-semibold text-gray-900">
                Ask about your document
              </h3>

              <p className="text-sm text-gray-500 mt-2 leading-6">
                Our AI assistant can help you understand the information
                contained in this medical document.
              </p>

              <div className="mt-6 space-y-2 text-left">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
                  Try asking
                </p>

                <button
                  type="button"
                  onClick={() => sendMessage("What is this report about?")}
                  className="w-full text-left px-4 py-3 border rounded-xl text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition"
                >
                  What is this report about?
                </button>

                <button
                  type="button"
                  onClick={() =>
                    sendMessage(
                      "What are the abnormal findings in this report?",
                    )
                  }
                  className="w-full text-left px-4 py-3 border rounded-xl text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition"
                >
                  What are the abnormal findings?
                </button>

                <button
                  type="button"
                  onClick={() =>
                    sendMessage(
                      "Can you explain the important results in simple language?",
                    )
                  }
                  className="w-full text-left px-4 py-3 border rounded-xl text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition"
                >
                  Explain the important results simply
                </button>
              </div>
            </div>
          ) : chatExpired ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-sm">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mb-5">
                  ⚠️
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                  Chat session expired
                </h3>

                <p className="text-sm text-gray-500 mt-2 leading-6">
                  Your document chat session is no longer available. Start a new
                  chat to continue asking questions about this document.
                </p>

                <button
                  type="button"
                  onClick={restartChat}
                  className="mt-6 px-5 py-2.5 bg-black text-white rounded-xl text-sm hover:bg-gray-800 transition"
                >
                  Restart Chat
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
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
            </div>
          )}
        </div>

        {/* Input */}
        {!chatExpired && (
          <div className="border-t bg-white p-4">
            <div className="border rounded-2xl px-3 py-2 focus-within:border-gray-400 transition">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();

                    if (message.trim() && !isSending) {
                      sendMessage();
                    }
                  }
                }}
                placeholder="Ask anything about this document..."
                rows={2}
                disabled={isSending}
                className="w-full resize-none outline-none text-sm text-gray-800 placeholder:text-gray-400 disabled:opacity-50"
              />

              <div className="flex items-center justify-between mt-2">
                <p className="text-[11px] text-gray-400">
                  AI answers are based on the uploaded document.
                </p>

                <button
                  type="button"
                  onClick={() => sendMessage()}
                  disabled={!message.trim() || isSending}
                  className="px-4 py-2 bg-black text-white text-sm rounded-xl hover:bg-gray-800 transition disabled:opacity-30 disabled:cursor-not-allowed"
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

export default DocumentChat;
