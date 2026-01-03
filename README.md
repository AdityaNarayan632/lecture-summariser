# Echo-Summarize 🎧📘

Echo-Summarize is a backend-focused MERN project that converts lecture audio uploads into structured study material such as summaries, key terms, and practice MCQs.

The core goal of this project is to demonstrate **asynchronous job-based backend processing**, **file uploads**, **database persistence**, and **AI-ready architecture**, rather than just building a simple CRUD app.

---

## 🚀 Features

- Upload lecture audio files
- Non-blocking, asynchronous background processing
- Job status tracking (`uploaded → processing → completed`)
- Automatically generates:
  - 5-point summary
  - Key terms with definitions
  - Practice MCQs
- Results stored persistently in MongoDB
- Simple frontend to upload files and view results

---

## 🛠 Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Multer (file uploads)

### AI Layer (Pluggable)
- Mock AI (default – no billing required)
- OpenAI / Gemini (architecture ready, optional)

### Frontend
- HTML
- CSS
- Vanilla JavaScript

---

## 🧠 System Architecture

1. User uploads an audio file
2. Server immediately responds with a **Job ID**
3. Background processor handles long-running tasks:
   - Transcription (mocked for now)
   - Summary generation
   - Key term extraction
   - MCQ generation
4. Results are saved in MongoDB
5. Frontend polls job status and displays results when ready

> By default, the project runs fully using mock data and does not require any AI billing.

