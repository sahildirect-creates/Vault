const { stmts } = require('./db');

function startTimer() {
  console.log('[Timer] Dead man\'s switch monitor started (checks every 60s)');

  setInterval(() => {
    const activeVaults = stmts.getActiveVaults.all();
    const now = new Date();

    for (const vault of activeVaults) {
      const lastCheckIn = new Date(vault.last_check_in + 'Z');
      const deadline = new Date(lastCheckIn.getTime() + vault.check_in_interval_hours * 3600000);
      const msRemaining = deadline - now;
      const totalMs = vault.check_in_interval_hours * 3600000;
      const pctElapsed = 1 - (msRemaining / totalMs);

      if (msRemaining <= 0) {
        // Trigger unlock
        stmts.unlockVault.run(vault.id);
        stmts.insertNotification.run(vault.id, 'danger', '⚠ VAULT UNLOCKED — Owner inactivity period expired. Beneficiary access is now enabled.');
        stmts.insertNotification.run(vault.id, 'warning', 'Notifications sent to all registered beneficiaries.');
        console.log(`[Timer] Vault #${vault.id} "${vault.name}" UNLOCKED due to inactivity`);
      } else if (pctElapsed >= 0.75) {
        // Check if we already sent a 75% warning recently
        const recent = stmts.getNotifications.all(vault.id);
        const has75Warning = recent.some(n => n.message.includes('75%') && (now - new Date(n.created_at + 'Z')) < totalMs * 0.1);
        if (!has75Warning) {
          const hoursLeft = Math.round(msRemaining / 3600000);
          stmts.insertNotification.run(vault.id, 'warning', `⚠ 75% of check-in window elapsed. ~${hoursLeft}h remaining until vault unlocks.`);
        }
      } else if (pctElapsed >= 0.5) {
        const recent = stmts.getNotifications.all(vault.id);
        const has50Warning = recent.some(n => n.message.includes('50%') && (now - new Date(n.created_at + 'Z')) < totalMs * 0.1);
        if (!has50Warning) {
          const hoursLeft = Math.round(msRemaining / 3600000);
          stmts.insertNotification.run(vault.id, 'info', `Check-in reminder: 50% of window elapsed. ~${hoursLeft}h remaining.`);
        }
      }
    }
  }, 60000);
}

module.exports = { startTimer };
