// SQLite data layer. Uses better-sqlite3 (synchronous, zero-config, file-based).
import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data.sqlite');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS subscribers (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT,
    status        TEXT NOT NULL DEFAULT 'pending',   -- pending | confirmed | unsubscribed
    source        TEXT,
    confirm_token TEXT NOT NULL,
    unsub_token   TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    confirmed_at  TEXT,
    unsubscribed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS sends (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    month       INTEGER NOT NULL,            -- 1..12 template sent
    subject     TEXT NOT NULL,
    recipients  INTEGER NOT NULL DEFAULT 0,
    failures    INTEGER NOT NULL DEFAULT 0,
    sent_at     TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS send_log (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    send_id       INTEGER,
    subscriber_id INTEGER,
    email         TEXT,
    ok            INTEGER NOT NULL DEFAULT 1,
    error         TEXT,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const token = () => crypto.randomBytes(24).toString('hex');

export const Subscribers = {
  /** Insert a new pending subscriber, or return the existing row.
   *  Re-subscribing a previously unsubscribed address flips it back to pending. */
  upsert(email, name, source) {
    email = String(email || '').trim().toLowerCase();
    name = (name || '').trim();
    const existing = db.prepare('SELECT * FROM subscribers WHERE email = ?').get(email);
    if (existing) {
      if (existing.status === 'unsubscribed') {
        const t = token();
        db.prepare(
          `UPDATE subscribers SET status='pending', name=COALESCE(NULLIF(?,''), name),
             confirm_token=?, unsubscribed_at=NULL WHERE id=?`
        ).run(name, t, existing.id);
        return { ...existing, status: 'pending', confirm_token: t, resubscribed: true };
      }
      return { ...existing, existed: true };
    }
    const confirm_token = token();
    const unsub_token = token();
    const info = db.prepare(
      `INSERT INTO subscribers (email, name, source, confirm_token, unsub_token)
       VALUES (?, ?, ?, ?, ?)`
    ).run(email, name, source || 'website', confirm_token, unsub_token);
    return db.prepare('SELECT * FROM subscribers WHERE id = ?').get(info.lastInsertRowid);
  },

  byConfirmToken: (t) => db.prepare('SELECT * FROM subscribers WHERE confirm_token = ?').get(t),
  byUnsubToken:   (t) => db.prepare('SELECT * FROM subscribers WHERE unsub_token = ?').get(t),

  confirm(id) {
    db.prepare(`UPDATE subscribers SET status='confirmed', confirmed_at=datetime('now') WHERE id=?`).run(id);
  },
  unsubscribe(id) {
    db.prepare(`UPDATE subscribers SET status='unsubscribed', unsubscribed_at=datetime('now') WHERE id=?`).run(id);
  },
  confirmed: () => db.prepare(`SELECT * FROM subscribers WHERE status='confirmed' ORDER BY id`).all(),
  all:       () => db.prepare('SELECT * FROM subscribers ORDER BY created_at DESC').all(),
  counts() {
    const rows = db.prepare('SELECT status, COUNT(*) n FROM subscribers GROUP BY status').all();
    const out = { pending: 0, confirmed: 0, unsubscribed: 0, total: 0 };
    for (const r of rows) { out[r.status] = r.n; out.total += r.n; }
    return out;
  }
};

export const Sends = {
  record(month, subject, recipients, failures) {
    const info = db.prepare(
      'INSERT INTO sends (month, subject, recipients, failures) VALUES (?, ?, ?, ?)'
    ).run(month, subject, recipients, failures);
    return info.lastInsertRowid;
  },
  log(send_id, sub, ok, error) {
    db.prepare(
      'INSERT INTO send_log (send_id, subscriber_id, email, ok, error) VALUES (?, ?, ?, ?, ?)'
    ).run(send_id, sub.id, sub.email, ok ? 1 : 0, error || null);
  },
  recent: () => db.prepare('SELECT * FROM sends ORDER BY sent_at DESC LIMIT 24').all()
};

export default db;
