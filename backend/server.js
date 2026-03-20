const express = require("express");
const multer = require("multer");
const cors = require("cors");
const Tesseract = require("tesseract.js");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const upload = multer({ dest: uploadDir });

// Test route
app.get("/", (req, res) => {
  res.send("Backend is working!");
});

// OCR API
app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const result = await Tesseract.recognize(
      req.file.path,
      "eng"
    );

    const text = result.data.text || "No text found";

    // Basic math → LaTeX
    const latex = text
      .replace(/=/g, " = ")
      .replace(/\^/g, "^{ }");

    res.json({ text, latex });

  } catch (error) {
    console.error("OCR ERROR:", error);
    res.status(500).json({ error: "OCR failed" });
  }
});

app.listen(5000, () => {
  console.log("🚀 Backend running on http://localhost:5000");
});
