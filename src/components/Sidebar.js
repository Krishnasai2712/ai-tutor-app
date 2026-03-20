import React, { useState } from "react";
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

function Sidebar({ isOpen, toggle }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  // 🔹 AI CHAT
  const sendMessage = async () => {
    if (!input) return;

    const userMessage = input;

    const newMessages = [
      ...messages,
      { role: "user", text: userMessage }
    ];

    setMessages(newMessages);
    setInput("");

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.REACT_APP_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openai/gpt-4o-mini",
          messages: [
            { role: "system", content: "You are an AI Tutor." },
            { role: "user", content: userMessage }
          ]
        })
      });

      const data = await res.json();

      const aiReply =
        data.choices?.[0]?.message?.content || "No response";

      setMessages([
        ...newMessages,
        { role: "ai", text: aiReply }
      ]);

    } catch (error) {
      console.error(error);
    }
  };

  // 🔹 IMAGE OCR
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    setMessages((prev) => [
      ...prev,
      { role: "user", text: "📷 Image uploaded" }
    ]);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: `📄 Text:\n${data.text}\n\n📐 LaTeX:\n${data.latex}`
        }
      ]);

    } catch (err) {
      console.error(err);

      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "❌ OCR failed" }
      ]);
    }
  };

  return (
    <div style={{
      position: "fixed",
      top: 0,
      right: isOpen ? 0 : "-320px",
      width: "320px",
      height: "100%",
      background: "#111",
      color: "#fff",
      padding: "15px",
      transition: "0.3s",
      display: "flex",
      flexDirection: "column"
    }}>
      <h2>🤖 AI Tutor</h2>
      <button onClick={toggle}>Close ❌</button>

      {/* Chat Messages */}
      <div style={{ flex: 1, overflowY: "auto", marginTop: "10px" }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            textAlign: msg.role === "user" ? "right" : "left",
            margin: "5px"
          }}>
            <div style={{
              background: msg.role === "user" ? "#3b82f6" : "#374151",
              padding: "8px",
              borderRadius: "10px",
              display: "inline-block",
              whiteSpace: "pre-wrap"
            }}>

              {/* 🔥 LaTeX Rendering */}
              {msg.text.includes("📐 LaTeX") ? (
                <>
                  <div>{msg.text}</div>

                  <BlockMath
                    math={
                      msg.text.split("📐 LaTeX:\n")[1] || ""
                    }
                  />
                </>
              ) : (
                msg.text
              )}

            </div>
          </div>
        ))}
      </div>

      {/* Input + Upload */}
      <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>

        {/* Image Upload */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
        />

        {/* Text Input */}
        <div style={{ display: "flex" }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something..."
            style={{ flex: 1, padding: "8px" }}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage}>Send</button>
        </div>

      </div>
    </div>
  );
}

export default Sidebar;
