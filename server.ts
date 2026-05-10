import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import initSqlJs from "sql.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";

// Initialize express app
const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "database.sqlite");
const JWT_SECRET = process.env.JWT_SECRET || "kuwu_vibe_secret_key_2024";

app.use(cors());
app.use(express.json());

let db: any;

async function initDb() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log("Connected to the SQLite database (WASM).");
  } else {
    db = new SQL.Database();
    console.log("Initialized new SQLite database (WASM).");
  }
  initializeDatabase();
}

function saveDb() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

const db_run = (sql: string, params: any[] = []) => {
  db.run(sql, params);
  saveDb();
  const res = db.exec("SELECT last_insert_rowid() as id");
  return { lastID: res[0].values[0][0] };
};

const db_get = (sql: string, params: any[] = []) => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const result = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return result;
};

const db_all = (sql: string, params: any[] = []) => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
};

function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      displayName TEXT,
      photoURL TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Ensure default user exists
  const defaultUser = db_get("SELECT id FROM users WHERE id = ?", ["default-user"]);
  if (!defaultUser) {
    db_run(`INSERT INTO users (id, username, email, password_hash, displayName, photoURL) VALUES (?, ?, ?, ?, ?, ?)`, 
      ["default-user", "guest", "guest@example.com", "nopassword", "Guest User", "https://api.dicebear.com/7.x/avataaars/svg?seed=guest"]);
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      priority TEXT,
      status TEXT,
      dueDate DATETIME,
      focusSessions INTEGER DEFAULT 0,
      totalFocusTime INTEGER DEFAULT 0,
      subtasks TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT,
      startTime DATETIME NOT NULL,
      endTime DATETIME NOT NULL,
      notes TEXT,
      reminderEnabled BOOLEAN DEFAULT 0,
      reminderMinutes INTEGER DEFAULT 15,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);
  saveDb();
}

// --- Auth Endpoints ---

// Sign Up
app.post("/api/auth/signup", async (req, res) => {
  res.json({ success: true, user: { id: "default-user", username: "guest", displayName: "Guest User" } });
});

// Login
app.post("/api/auth/login", async (req, res) => {
  res.json({ success: true, user: { id: "default-user", username: "guest", displayName: "Guest User" } });
});

// Get Current User
app.get("/api/auth/me", (req, res) => {
  const user = db_get("SELECT id, username, email, displayName, photoURL FROM users WHERE id = ?", ["default-user"]);
  res.json(user);
});

// --- Task Endpoints ---

app.get("/api/tasks", (req, res) => {
  const rows = db_all("SELECT * FROM tasks WHERE userId = ? ORDER BY dueDate ASC", ["default-user"]);
  res.json(rows.map((row: any) => ({
    ...row,
    completed: row.status === 'completed',
    subtasks: row.subtasks ? JSON.parse(row.subtasks) : []
  })));
});

app.post("/api/tasks", (req, res) => {
  try {
    const { id, title, description, category, priority, dueDate, subtasks } = req.body;
    
    const sql = `INSERT INTO tasks (id, userId, title, description, category, priority, status, dueDate, subtasks, createdAt, updatedAt) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;
    
    db_run(sql, [id, "default-user", title, description, category, priority, 'todo', dueDate, JSON.stringify(subtasks || [])]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.patch("/api/tasks/:id", (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    
    if (updates.subtasks) {
      updates.subtasks = JSON.stringify(updates.subtasks);
    }

    const keys = Object.keys(updates);
    const values = Object.values(updates);
    
    if (keys.length === 0) return res.status(400).json({ error: "No fields to update" });

    const setClause = keys.map(k => `${k} = ?`).join(", ");
    const sql = `UPDATE tasks SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`;

    db_run(sql, [...values, id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  try {
    db_run("DELETE FROM tasks WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Event Endpoints ---

app.get("/api/events", (req, res) => {
  try {
    const rows = db_all("SELECT * FROM events WHERE userId = ? ORDER BY startTime ASC", ["default-user"]);
    res.json(rows.map((row: any) => ({
      ...row,
      reminder: {
        enabled: !!row.reminderEnabled,
        minutesBefore: row.reminderMinutes,
        alarm: true
      }
    })));
  } catch (err: any) {
    res.status(500).json({ error: "Database error: " + err.message });
  }
});

app.post("/api/events", (req, res) => {
  const { id, title, category, startTime, endTime, notes, reminder } = req.body;

  try {
    const sql = `INSERT INTO events (id, userId, title, category, startTime, endTime, notes, reminderEnabled, reminderMinutes) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db_run(sql, [
      id || uuidv4(), 
      "default-user", 
      title, 
      category, 
      startTime, 
      endTime, 
      notes, 
      reminder?.enabled ? 1 : 0, 
      reminder?.minutesBefore || 15
    ]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: "Database error: " + err.message });
  }
});

app.delete("/api/events/:id", (req, res) => {
  const { id } = req.params;
  try {
    db_run("DELETE FROM events WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Middleware for Vite ---

async function startServer() {
  await initDb();
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
