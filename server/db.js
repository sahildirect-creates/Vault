const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'vault.db'));

function initDB() {
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS vaults (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      owner_passphrase_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      check_in_interval_hours INTEGER DEFAULT 24,
      last_check_in TEXT DEFAULT (datetime('now')),
      is_unlocked INTEGER DEFAULT 0,
      shares_count INTEGER DEFAULT 3,
      threshold INTEGER DEFAULT 2,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS secrets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vault_id INTEGER NOT NULL REFERENCES vaults(id),
      label TEXT NOT NULL,
      encrypted_blob_cid TEXT NOT NULL,
      iv TEXT NOT NULL,
      auth_tag TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS beneficiaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vault_id INTEGER NOT NULL REFERENCES vaults(id),
      name TEXT NOT NULL,
      email TEXT,
      share_index INTEGER NOT NULL,
      encrypted_share TEXT NOT NULL,
      iv TEXT NOT NULL,
      auth_tag TEXT NOT NULL,
      share_access_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS check_in_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vault_id INTEGER NOT NULL REFERENCES vaults(id),
      checked_in_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vault_id INTEGER NOT NULL REFERENCES vaults(id),
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ipfs_fallback (
      cid TEXT PRIMARY KEY,
      data TEXT NOT NULL
    );
  `);
}

// Prepared statements — lazily initialized after initDB()
let stmts = {};

function prepareStatements() {
  stmts.insertVault = db.prepare(`INSERT INTO vaults (name, owner_passphrase_hash, salt, check_in_interval_hours, shares_count, threshold) VALUES (?, ?, ?, ?, ?, ?)`);
  stmts.getVault = db.prepare(`SELECT * FROM vaults WHERE id = ?`);
  stmts.updateCheckIn = db.prepare(`UPDATE vaults SET last_check_in = datetime('now') WHERE id = ?`);
  stmts.unlockVault = db.prepare(`UPDATE vaults SET is_unlocked = 1 WHERE id = ?`);

  stmts.insertSecret = db.prepare(`INSERT INTO secrets (vault_id, label, encrypted_blob_cid, iv, auth_tag) VALUES (?, ?, ?, ?, ?)`);
  stmts.getSecrets = db.prepare(`SELECT id, vault_id, label, encrypted_blob_cid, iv, auth_tag, created_at FROM secrets WHERE vault_id = ?`);

  stmts.insertBeneficiary = db.prepare(`INSERT INTO beneficiaries (vault_id, name, email, share_index, encrypted_share, iv, auth_tag, share_access_hash, salt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  stmts.getBeneficiaries = db.prepare(`SELECT id, vault_id, name, email, share_index, created_at FROM beneficiaries WHERE vault_id = ?`);
  stmts.getBeneficiary = db.prepare(`SELECT * FROM beneficiaries WHERE vault_id = ? AND name = ?`);

  stmts.insertCheckIn = db.prepare(`INSERT INTO check_in_log (vault_id) VALUES (?)`);

  stmts.insertNotification = db.prepare(`INSERT INTO notifications (vault_id, type, message) VALUES (?, ?, ?)`);
  stmts.getNotifications = db.prepare(`SELECT * FROM notifications WHERE vault_id = ? ORDER BY created_at DESC`);

  stmts.getActiveVaults = db.prepare(`SELECT * FROM vaults WHERE is_unlocked = 0`);

  stmts.insertIPFSFallback = db.prepare(`INSERT INTO ipfs_fallback (cid, data) VALUES (?, ?)`);
  stmts.getIPFSFallback = db.prepare(`SELECT data FROM ipfs_fallback WHERE cid = ?`);
}

module.exports = { db, initDB: () => { initDB(); prepareStatements(); }, stmts };
