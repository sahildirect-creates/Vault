const { Router } = require('express');
const { stmts } = require('../db');
const { generateSalt, deriveKey, hashKey, splitKey } = require('../crypto');

const router = Router();

// Create a new vault
router.post('/create', (req, res) => {
  try {
    const { name, passphrase, checkInIntervalHours = 24, shares = 3, threshold = 2 } = req.body;
    if (!name || !passphrase) {
      return res.status(400).json({ error: 'Name and passphrase are required' });
    }
    if (threshold > shares) {
      return res.status(400).json({ error: 'Threshold cannot exceed total shares' });
    }

    const salt = generateSalt();
    const key = deriveKey(passphrase, salt);
    const keyHash = hashKey(key);

    // Create vault
    const result = stmts.insertVault.run(
      name, keyHash, salt.toString('hex'), checkInIntervalHours, shares, threshold
    );
    const vaultId = result.lastInsertRowid;

    // Split the master key into Shamir shares
    const sharesList = splitKey(key, shares, threshold);

    // Log creation
    stmts.insertNotification.run(vaultId, 'info', `Vault "${name}" created. ${shares} shares generated with threshold ${threshold}.`);
    stmts.insertCheckIn.run(vaultId);

    res.json({
      vaultId: Number(vaultId),
      shares: sharesList,
      threshold,
      message: `Vault created. Assign ${shares} shares to beneficiaries.`,
    });
  } catch (err) {
    console.error('Create vault error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Unlock (authenticate into) vault
router.post('/unlock', (req, res) => {
  try {
    const { vaultId, passphrase } = req.body;
    const vault = stmts.getVault.get(vaultId);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });

    const key = deriveKey(passphrase, vault.salt);
    const keyHash = hashKey(key);
    if (keyHash !== vault.owner_passphrase_hash) {
      return res.status(401).json({ error: 'Invalid passphrase' });
    }

    res.json({
      vaultId: vault.id,
      name: vault.name,
      isUnlocked: !!vault.is_unlocked,
      lastCheckIn: vault.last_check_in,
      checkInIntervalHours: vault.check_in_interval_hours,
      sharesCount: vault.shares_count,
      threshold: vault.threshold,
      createdAt: vault.created_at,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check in (reset dead man's switch)
router.post('/check-in', (req, res) => {
  try {
    const { vaultId, passphrase } = req.body;
    const vault = stmts.getVault.get(vaultId);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });
    if (vault.is_unlocked) return res.status(400).json({ error: 'Vault is already unlocked' });

    const key = deriveKey(passphrase, vault.salt);
    if (hashKey(key) !== vault.owner_passphrase_hash) {
      return res.status(401).json({ error: 'Invalid passphrase' });
    }

    stmts.updateCheckIn.run(vaultId);
    stmts.insertCheckIn.run(vaultId);
    stmts.insertNotification.run(vaultId, 'success', 'Owner checked in. Dead man\'s switch timer reset.');

    res.json({ message: 'Check-in successful. Timer reset.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Trigger unlock (demo simulation)
router.post('/trigger-unlock', (req, res) => {
  try {
    const { vaultId } = req.body;
    const vault = stmts.getVault.get(vaultId);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });
    if (vault.is_unlocked) return res.status(400).json({ error: 'Vault already unlocked' });

    stmts.unlockVault.run(vaultId);
    stmts.insertNotification.run(vaultId, 'danger', '⚠ VAULT UNLOCKED — Owner inactivity detected. Beneficiary access enabled.');
    stmts.insertNotification.run(vaultId, 'warning', 'Notification sent to all beneficiaries: vault access is now available.');

    res.json({ message: 'Vault unlocked. Beneficiaries can now access their shares.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get vault status
router.get('/status/:id', (req, res) => {
  try {
    const vault = stmts.getVault.get(req.params.id);
    if (!vault) return res.status(404).json({ error: 'Vault not found' });

    const secrets = stmts.getSecrets.all(vault.id);
    const beneficiaries = stmts.getBeneficiaries.all(vault.id);

    const lastCheckIn = new Date(vault.last_check_in + 'Z');
    const deadline = new Date(lastCheckIn.getTime() + vault.check_in_interval_hours * 3600000);
    const now = new Date();
    const msRemaining = Math.max(0, deadline - now);

    res.json({
      vaultId: vault.id,
      name: vault.name,
      isUnlocked: !!vault.is_unlocked,
      lastCheckIn: vault.last_check_in,
      checkInIntervalHours: vault.check_in_interval_hours,
      sharesCount: vault.shares_count,
      threshold: vault.threshold,
      secretsCount: secrets.length,
      beneficiariesCount: beneficiaries.length,
      msRemaining,
      deadline: deadline.toISOString(),
      createdAt: vault.created_at,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
