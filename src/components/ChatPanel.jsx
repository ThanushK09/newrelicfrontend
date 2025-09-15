import React, { useState } from "react";
import api from "../services/apiService";
import { X } from "react-feather";

const ChatPanel = ({ log, onClose }) => {
  const [messages, setMessages] = useState([
    { sender: "ai", text: `Hello! I noticed an issue: ${log.message}` },
  ]);
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");

    try {
      const res = await api.post("/logs/insights", {
        logs: [log],
        query: input,
      });
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: res.data.insights || "No insights available." },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Failed to get AI response." },
      ]);
    }
  };

  const handleEscalate = async (level) => {
    try {
      await api.post("/tickets/escalate", { log, level });
      alert(`Log escalated to ${level}`);
    } catch (err) {
      alert("Failed to escalate log.");
    }
  };

  return (
    <div className="fixed bottom-5 right-5 w-96 h-[500px] bg-white shadow-2xl border rounded-2xl flex flex-col animate-slide-in z-50">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b bg-blue-600 text-white rounded-t-2xl">
        <h3 className="font-semibold text-lg">AI Assistant</h3>
        <button onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-2 rounded-lg max-w-[80%] ${
              msg.sender === "ai"
                ? "bg-gray-200 text-gray-800 self-start"
                : "bg-blue-500 text-white self-end ml-auto"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 border-t flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 border px-2 py-1 rounded"
          placeholder="Ask AI..."
        />
        <button
          onClick={handleSend}
          className="bg-blue-600 text-white px-3 py-1 rounded"
        >
          Send
        </button>
      </div>

      {/* Escalation buttons */}
      <div className="p-3 border-t flex justify-between bg-gray-100 rounded-b-2xl">
        <button
          onClick={() => handleEscalate("L1")}
          className="bg-gray-200 px-2 py-1 rounded"
        >
          Escalate L1
        </button>
        <button
          onClick={() => handleEscalate("L2")}
          className="bg-gray-200 px-2 py-1 rounded"
        >
          Escalate L2
        </button>
        <button
          onClick={() => handleEscalate("L3")}
          className="bg-gray-200 px-2 py-1 rounded"
        >
          Escalate L3
        </button>
      </div>
    </div>
  );
};

export default ChatPanel;
