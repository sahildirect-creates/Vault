import { useState, useEffect } from 'react';

export default function VaultTimer({ status, onCheckIn, onSimulate }) {
  const [remaining, setRemaining] = useState(status.msRemaining);

  useEffect(() => {
    setRemaining(status.msRemaining);
    const interval = setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [status.msRemaining]);

  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const pct = status.checkInIntervalHours > 0
    ? Math.max(0, Math.min(100, (remaining / (status.checkInIntervalHours * 3600000)) * 100))
    : 0;

  const isUrgent = pct < 25;
  const isWarning = pct < 50;

  const strokeColor = status.isUnlocked
    ? '#ef4444'
    : isUrgent
    ? '#ef4444'
    : isWarning
    ? '#f59e0b'
    : '#10b981';

  // SVG circle params
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct / 100);

  return (
    <div className="bg-vault-card border border-vault-border rounded-xl p-6">
      <div className="flex items-center gap-6">
        {/* Circular timer */}
        <div className="relative w-36 h-36 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64" cy="64" r={radius}
              fill="none" stroke="#1e1e2e" strokeWidth="8"
            />
            <circle
              cx="64" cy="64" r={radius}
              fill="none" stroke={strokeColor} strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {status.isUnlocked ? (
              <>
                <span className="text-2xl">🔓</span>
                <span className="text-xs text-vault-danger font-medium">UNLOCKED</span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1 mb-0.5">
                  <span
                    className="w-2 h-2 rounded-full animate-pulse-dot"
                    style={{ backgroundColor: strokeColor }}
                  />
                  <span className="text-[10px] uppercase tracking-wider" style={{ color: strokeColor }}>
                    Active
                  </span>
                </div>
                <span className="text-xl font-bold text-vault-text-bright font-mono">
                  {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Info + actions */}
        <div className="flex-1">
          <h3 className="text-sm font-medium text-vault-text mb-1">Dead Man's Switch</h3>
          <p className="text-xs text-vault-text/60 mb-4">
            {status.isUnlocked
              ? 'Vault has been unlocked due to inactivity. Beneficiaries can now access secrets.'
              : `Check in within ${status.checkInIntervalHours}h to keep your vault locked. Last check-in: ${new Date(status.lastCheckIn + 'Z').toLocaleString()}`
            }
          </p>
          <div className="flex gap-2">
            {!status.isUnlocked && (
              <>
                <button
                  onClick={onCheckIn}
                  className="px-4 py-2 bg-vault-success/10 text-vault-success text-sm font-medium rounded-lg hover:bg-vault-success/20 border border-vault-success/20 transition"
                >
                  Check In Now
                </button>
                <button
                  onClick={onSimulate}
                  className="px-4 py-2 bg-vault-danger/10 text-vault-danger text-sm font-medium rounded-lg hover:bg-vault-danger/20 border border-vault-danger/20 transition"
                >
                  Simulate Inactivity
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
