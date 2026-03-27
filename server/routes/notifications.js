const { Router } = require('express');
const { stmts } = require('../db');

const router = Router();

router.get('/:vaultId', (req, res) => {
  try {
    const notifications = stmts.getNotifications.all(req.params.vaultId);
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
