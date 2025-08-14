# 📘 Google NotebookLM Clone - Backend

This is the **backend service** for the Google NotebookLM Clone.  
It handles **PDF uploads, text extraction, embedding generation, and AI-powered Q&A**.  

The backend is built with **Node.js + Express**, uses **PDF parse** for file uploads, and integrates with **OpenAI API**.

---

## 🚀 Features
- 📂 Upload PDF files (`/upload` endpoint).  
- 🔑 Session management for each upload.  
- 🤖 Q&A over uploaded PDFs (`/ask` endpoint).  
- 🧠 Uses **OpenAI Embeddings + Chat** for context-aware answers.  

---

## 🛠️ Tech Stack
- Node.js  
- Express.js  
- pdf-parse (PDF text extraction)  
- OpenAI API (Embeddings + Chat)  

---

## 📦 Installation

### 1. Clone the repo
```bash
git clone https://github.com/d-parinita/google-notebooklm-backend
cd google-notebooklm-backend
