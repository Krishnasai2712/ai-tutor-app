import React, { useState } from "react";
import Sidebar from "./components/Sidebar";

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>

      {/* Navbar */}
      <div style={{
        background: "#1f2937",
        padding: "15px",
        textAlign: "center"
      }}>
        <button
          onClick={() => setIsOpen(true)}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            cursor: "pointer"
          }}
        >
          🎓 AI Tutor
        </button>
      </div>

      {/* Sidebar Component */}
      <Sidebar
        isOpen={isOpen}
        toggle={() => setIsOpen(false)}
      />

      {/* Main Content */}
      <div style={{ padding: "20px" }}>
        <h1>Welcome to AI Tutor App</h1>
        <p>Click the AI Tutor button to start chatting 🤖</p>
      </div>

    </div>
  );
}

export default App;
