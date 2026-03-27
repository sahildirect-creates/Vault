const { Router } = require('express');
const { stmts } = require('../db');
const { generateSalt, deriveKey, hashKey, encrypt, decrypt, combineShares } = require('../crypto');
const { getFromIPFS } = require('../ipfs');

const router = Router();

// Add a beneficiary with their encrypted share
router.post('/add', (req, res) => {
  try {
    const { vaultId, name, email, beneficiaryPassphrase, shareHex, shareIndex } = req.body;
    if (!vaultId || !name || !beneficiaryPassphrase || !shareHex || shareIndex === undefined) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const vault = stmts.getVault.get(vaultId);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });

    // Derive a key from the beneficiary's passphrase
    const salt = generateSalt();
    const benKey = deriveKey(beneficiaryPassphrase, salt);
    const accessHash = hashKey(benKey);

    // Encrypt the Shamir share with the beneficiary's key
    const { ciphertext, iv, authTag } = encrypt(shareHex, benKey);

    stmts.insertBeneficiary.run(
      vaultId, name, email || null, shareIndex,
      ciphertext, iv, authTag, accessHash, salt.toString('hex')
    );

    stmts.insertNotification.run(vaultId, 'info', `Beneficiary "${name}" added with share #${shareIndex + 1}.`);

    res.json({ message: `Beneficiary "${name}" added successfully`, shareIndex });
  } catch (err) {
    console.error('Add beneficiary error:', err);
    res.status(500).json({ error: err.message });
  }
});

// List beneficiaries (no sensitive data)
router.get('/list/:vaultId', (req, res) => {
  try {
    const beneficiaries = stmts.getBeneficiaries.all(req.params.vaultId);
    res.json({ beneficiaries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Beneficiary access: get their decrypted share
router.post('/access', (req, res) => {
  try {
    const { vaultId, name, passphrase } = req.body;
    const vault = stmts.getVault.get(vaultId);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });
    if (!vault.is_unlocked) {
      return res.status(403).json({ error: 'Vault is still locked. The owner is still active.' });
    }

    const ben = stmts.getBeneficiary.get(vaultId, name);
    if (!ben) return res.status(404).json({ error: 'Beneficiary not found' });

    const benKey = deriveKey(passphrase, ben.salt);
    if (hashKey(benKey) !== ben.share_access_hash) {
      return res.status(401).json({ error: 'Invalid beneficiary passphrase' });
    }

    // Decrypt their share
    const shareHex = decrypt(ben.encrypted_share, benKey, ben.iv, ben.auth_tag);

    stmts.insertNotification.run(vaultId, 'warning', `Beneficiary "${name}" accessed their share.`);

    res.json({
      shareHex,
      shareIndex: ben.share_index,
      threshold: vault.threshold,
      totalShares: vault.shares_count,
    });
  } catch (err) {
    console.error('Beneficiary access error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Combine shares and decrypt all secrets
router.post('/combine', async (req, res) => {
  try {
    const { vaultId, shares } = req.body;
    if (!shares || !Array.isArray(shares)) {
      return res.status(400).json({ error: 'Shares array is required' });
    }

    const vault = stmts.getVault.get(vaultId);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });
    if (!vault.is_unlocked) {
      return res.status(403).json({ error: 'Vault is still locked' });
    }
    if (shares.length < vault.threshold) {
      return res.status(400).json({ error: `Need at least ${vault.threshold} shares, got ${shares.length}` });
    }

    // Reconstruct the master key
    const masterKey = combineShares(shares);

    // Fetch and decrypt all secrets
    const secrets = stmts.getSecrets.all(vaultId);
    const decryptedSecrets = [];

    for (const secret of secrets) {
      const encryptedData = await getFromIPFS(secret.encrypted_blob_cid);
      const plaintext = decrypt(encryptedData, masterKey, secret.iv, secret.auth_tag);
      decryptedSecrets.push({
        id: secret.id,
        label: secret.label,
        plaintext,
        cid: secret.encrypted_blob_cid,
      });
    }

    stmts.insertNotification.run(vaultId, 'danger', `Master key reconstructed. ${decryptedSecrets.length} secret(s) decrypted by beneficiaries.`);

    res.json({ secrets: decryptedSecrets });
  } catch (err) {
    console.error('Combine shares error:', err);
    res.status(500).json({ error: 'Failed to reconstruct key. Are the shares correct?' });
  }
});

module.exports = router;
