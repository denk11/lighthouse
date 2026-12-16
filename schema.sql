CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (full_name, email, password_hash)
VALUES ('Test User', 'test@lighthouse.local', 'salt:hash_value');

SELECT id, full_name, email, created_at FROM users;

UPDATE users
SET full_name = 'Updated User Name'
WHERE id = 1;

DELETE FROM users
WHERE email = 'test@lighthouse.local';
