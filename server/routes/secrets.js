const { Router } = require('express');
const { stmts } = require('../db');
const { deriveKey, hashKey, encrypt } = require('../crypto');
const { addToIPFS } = require('../ipfs');

const router = Router();

// Add a secret
router.post('/add', async (req, res) => {
  try {
    const { vaultId, passphrase, label, plaintext } = req.body;
    if (!vaultId || !passphrase || !label || !plaintext) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const vault = stmts.getVault.get(vaultId);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });

    const key = deriveKey(passphrase, vault.salt);
    if (hashKey(key) !== vault.owner_passphrase_hash) {
      return res.status(401).json({ error: 'Invalid passphrase' });
    }

    // Encrypt the secret
    const { ciphertext, iv, authTag } = encrypt(plaintext, key);

    // Upload encrypted blob to IPFS
    const cid = await addToIPFS(ciphertext);

    // Store CID + IV in database
    stmts.insertSecret.run(vaultId, label, cid, iv, authTag);
    stmts.insertNotification.run(vaultId, 'info', `Secret "${label}" encrypted and stored. CID: ${cid.slice(0, 16)}...`);

    res.json({ message: 'Secret encrypted and stored', cid, label });
  } catch (err) {
    console.error('Add secret error:', err);
    res.status(500).json({ error: err.message });
  }
});

// List secrets (metadata only)
router.get('/list/:vaultId', (req, res) => {
  try {
    const secrets = stmts.getSecrets.all(req.params.vaultId);
    res.json({
      secrets: secrets.map((s) => ({
        id: s.id,
        label: s.label,
        cid: s.encrypted_blob_cid,
        createdAt: s.created_at,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
