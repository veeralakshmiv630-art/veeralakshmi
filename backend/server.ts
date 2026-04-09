import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import cors from "cors";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";
const PORT = 3000;

const USERS_FILE = path.join(__dirname, "data", "users.json");
const REPORTS_FILE = path.join(__dirname, "data", "reports.json");
const UPLOADS_DIR = path.join(__dirname, "uploads");

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_DIR));

// Helper to read/write JSON files
const readData = (file: string) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeData = (file: string, data: any) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// --- Auth Routes ---

app.post("/api/auth/signup", async (req, res) => {
  const { email, password, name, role } = req.body;
  const users = readData(USERS_FILE);

  if (users.find((u: any) => u.email === email)) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now().toString(), email, password: hashedPassword, name, role };
  users.push(newUser);
  writeData(USERS_FILE, users);

  const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET);
  res.json({ token, user: { id: newUser.id, email, name, role } });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const users = readData(USERS_FILE);
  const user = users.find((u: any) => u.email === email);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

// --- Middleware to verify JWT ---
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// --- Report Routes ---

app.get("/api/reports", authenticate, (req: any, res) => {
  const reports = readData(REPORTS_FILE);
  // Filter based on role if needed, but for now return all for doctors/admins
  // In a real app, patients would only see their own
  res.json(reports);
});

app.post("/api/reports", authenticate, upload.single("file"), (req: any, res) => {
  const { patientName, type, findings, interpretation, recommendations, status } = req.body;
  const reports = readData(REPORTS_FILE);

  const newReport = {
    id: Date.now().toString(),
    patientName,
    type,
    findings,
    interpretation,
    recommendations,
    status: status || "pending",
    date: new Date().toISOString(),
    fileUrl: req.file ? `/uploads/${req.file.filename}` : null,
    createdBy: req.user.id,
    comments: [],
  };

  reports.push(newReport);
  writeData(REPORTS_FILE, reports);
  res.json(newReport);
});

app.patch("/api/reports/:id", authenticate, (req: any, res) => {
  const { id } = req.params;
  const updates = req.body;
  const reports = readData(REPORTS_FILE);
  const index = reports.findIndex((r: any) => r.id === id);

  if (index === -1) return res.status(404).json({ message: "Report not found" });

  reports[index] = { ...reports[index], ...updates };
  writeData(REPORTS_FILE, reports);
  res.json(reports[index]);
});

// --- Vite Middleware ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
