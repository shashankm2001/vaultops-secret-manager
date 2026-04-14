import sqlite3 from "sqlite3";

export const db = new sqlite3.Database("./secrets.db", (err) => {
    if (err) {
        console.error("DB error:", err);
    }
    else {
        console.log("Connected to SQLite DB");
    }
});
db.run(`
  CREATE TABLE IF NOT EXISTS secrets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT,
    value TEXT,
    version INTEGER,
    isCurrent BOOLEAN
  )
`);



