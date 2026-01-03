require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const port = 3000;

/* ===========================
   ENV / CONFIG
=========================== */

const AI_PROVIDER = process.env.AI_PROVIDER || "mock"; // mock | openai
console.log("AI Provider:", AI_PROVIDER);

/* ===========================
   MONGODB
=========================== */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  });

/* ===========================
   SCHEMA
=========================== */

const jobSchema = new mongoose.Schema({
  filename: String,
  status: {
    type: String,
    enum: ["uploaded", "processing", "completed", "failed"],
    default: "uploaded",
  },
  transcript: String,
  summary: [String],
  keyTerms: [
    {
      term: String,
      definition: String,
    },
  ],
  mcqs: [
    {
      question: String,
      options: [String],
      answer: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Job = mongoose.model("Job", jobSchema);

/* ===========================
   FILE UPLOAD SETUP
=========================== */

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

/* ===========================
   BACKGROUND PROCESSOR
=========================== */

async function processJob(jobId) {
  await Job.findByIdAndUpdate(jobId, { status: "processing" });

  console.log(`Processing job ${jobId} (mock AI mode)...`);

  setTimeout(async () => {
    try {
      // 🔹 MOCK TRANSCRIPTION
      const transcript = `
This lecture explains asynchronous job-based backend systems.
It highlights why long-running tasks like AI processing
should not block HTTP requests and how job queues help scale applications.
      `.trim();

      // 🔹 MOCK AI OUTPUTS
      const summary = [
        "Explains asynchronous backend processing.",
        "Shows why long-running tasks should not block HTTP requests.",
        "Introduces job-based architectures for scalability.",
        "Demonstrates background task execution.",
        "Common design pattern in AI-powered systems.",
      ];

      const keyTerms = [
        {
          term: "Asynchronous Processing",
          definition:
            "Executing tasks in the background without blocking requests.",
        },
        {
          term: "Job Queue",
          definition:
            "A system that manages background jobs for later execution.",
        },
        {
          term: "HTTP Blocking",
          definition: "When long operations delay server responses.",
        },
        {
          term: "Background Worker",
          definition: "A process responsible for executing queued jobs.",
        },
        {
          term: "Scalability",
          definition: "Ability of a system to handle increased workload.",
        },
      ];

      const mcqs = [
        {
          question: "Why should long-running tasks not block HTTP requests?",
          options: [
            "They increase memory usage",
            "They reduce server responsiveness",
            "They corrupt databases",
            "They require authentication",
          ],
          answer: "They reduce server responsiveness",
        },
        {
          question: "What is the main purpose of a job queue?",
          options: [
            "To store frontend state",
            "To process tasks asynchronously",
            "To replace databases",
            "To handle routing",
          ],
          answer: "To process tasks asynchronously",
        },
        {
          question: "Which component executes background jobs?",
          options: ["Frontend", "Router", "Background worker", "Browser"],
          answer: "Background worker",
        },
        {
          question: "What problem do job-based systems primarily solve?",
          options: [
            "Authentication",
            "Blocking operations",
            "UI rendering",
            "File uploads",
          ],
          answer: "Blocking operations",
        },
        {
          question: "Why are job queues common in AI systems?",
          options: [
            "AI tasks are short",
            "AI tasks are long-running",
            "AI avoids databases",
            "AI runs in browsers",
          ],
          answer: "AI tasks are long-running",
        },
      ];

      await Job.findByIdAndUpdate(jobId, {
        status: "completed",
        transcript,
        summary,
        keyTerms,
        mcqs,
      });

      console.log(`Job ${jobId} completed`);
    } catch (err) {
      console.error("Job failed:", err);
      await Job.findByIdAndUpdate(jobId, { status: "failed" });
    }
  }, 2000);
}

/* ===========================
   ROUTES
=========================== */

app.post("/upload", upload.single("audio"), async (req, res) => {
  if (!req.file) return res.send("No file uploaded");

  const job = await Job.create({
    filename: req.file.filename,
  });

  processJob(job._id);
  res.send(`Uploaded. Job ID: ${job._id}`);
});

app.get("/job/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.status === "completed") {
      return res.json({
        status: "completed",
        result: {
          summary: job.summary,
          keyTerms: job.keyTerms,
          mcqs: job.mcqs,
        },
      });
    }

    if (job.status === "failed") {
      return res.json({ status: "failed", error: "Processing failed" });
    }

    res.json({ status: job.status });
  } catch {
    res.status(400).json({ message: "Invalid job ID" });
  }
});

/* ===========================
   START SERVER
=========================== */

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
