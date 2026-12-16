const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const db = new sqlite3.Database(path.join(__dirname, "database.sqlite"));

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
});

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
    const [salt, originalHex] = storedHash.split(":");
    if (!salt || !originalHex) return false;
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    const originalBuf = Buffer.from(originalHex, "hex");
    if (derivedBuf.length !== originalBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

app.post("/api/signup", (req, res) => {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password || password.length < 8) {
        return res.status(400).json({ message: "Invalid input data" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    db.get("SELECT id FROM users WHERE email = ?", [normalizedEmail], (err, existingUser) => {
        if (err) {
            return res.status(500).json({ message: "Database error" });
        }
        if (existingUser) {
            return res.status(409).json({ message: "Email already exists" });
        }

        const passwordHash = hashPassword(password);

        db.run(
            "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
            [fullName.trim(), normalizedEmail, passwordHash],
            function (insertErr) {
                if (insertErr) {
                    return res.status(500).json({ message: "Insert error" });
                }
                return res.status(201).json({
                    message: "Account created",
                    user: { id: this.lastID, fullName: fullName.trim(), email: normalizedEmail }
                });
            }
        );
    });
});

app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    db.get(
        "SELECT id, full_name, email, password_hash, created_at FROM users WHERE email = ?",
        [normalizedEmail],
        (err, user) => {
            if (err) {
                return res.status(500).json({ message: "Database error" });
            }
            if (!user || !verifyPassword(password, user.password_hash)) {
                return res.status(401).json({ message: "Invalid email or password" });
            }

            return res.status(200).json({
                message: `Welcome, ${user.full_name}`,
                user: { id: user.id, fullName: user.full_name, email: user.email }
            });
        }
    );
});

app.get("/api/users", (req, res) => {
    db.all("SELECT id, full_name, email, created_at FROM users ORDER BY id DESC", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: "Select error" });
        }
        res.json({ users: rows });
    });
});

app.put("/api/users/:id", (req, res) => {
    const { id } = req.params;
    const { fullName } = req.body;

    if (!fullName || !fullName.trim()) {
        return res.status(400).json({ message: "Full name required" });
    }

    db.run("UPDATE users SET full_name = ? WHERE id = ?", [fullName.trim(), id], function (err) {
        if (err) {
            return res.status(500).json({ message: "Update error" });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User updated" });
    });
});

app.delete("/api/users/:id", (req, res) => {
    const { id } = req.params;

    db.run("DELETE FROM users WHERE id = ?", [id], function (err) {
        if (err) {
            return res.status(500).json({ message: "Delete error" });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User deleted" });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
