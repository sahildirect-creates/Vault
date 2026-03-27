import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import VaultTimer from '../components/VaultTimer';
import SecretForm from '../components/SecretForm';
import BeneficiaryForm from '../components/BeneficiaryForm';
import NotificationPanel from '../components/NotificationPanel';

export default function Dashboard() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState(null);
  const [secrets, setSecrets] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [activeTab, setActiveTab] = useState('secrets');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('vault');
    if (!stored) { navigate('/'); return; }
    setSession(JSON.parse(stored));
  }, [navigate]);

  const refresh = useCallback(async () => {
    if (!session) return;
    try {
      const [s, sec, ben] = await Promise.all([
        api.vaultStatus(session.vaultId),
        api.listSecrets(session.vaultId),
        api.listBeneficiaries(session.vaultId),
      ]);
      setStatus(s);
      setSecrets(sec.secrets);
      setBeneficiaries(ben.beneficiaries);
    } catch (err) {
      console.error('Refresh error:', err);
    }
  }, [session]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, [refresh]);

  const handleCheckIn = async () => {
    try {
      await api.checkIn({ vaultId: session.vaultId, passphrase: session.passphrase });
      refresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSimulateUnlock = async () => {
    try {
      await api.triggerUnlock({ vaultId: session.vaultId });
      refresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('vault');
    navigate('/');
  };

  if (!session || !status) {
    return (
      <div className="min-h-screen bg-vault-bg flex items-center justify-center">
        <div className="animate-pulse text-vault-text">Loading vault...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vault-bg">
      {/* Vault unlocked overlay */}
      {status.isUnlocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-vault-bg/90 backdrop-blur-sm">
          <div className="text-center animate-fade-in-up">
            {/* Vault door animation */}
            <div className="relative w-64 h-48 mx-auto mb-8">
              <div className="absolute inset-0 bg-vault-card border border-vault-border rounded-2xl overflow-hidden">
                <div className="vault-door-left absolute left-0 top-0 w-1/2 h-full bg-gradient-to-r from-vault-card to-vault-border border-r border-vault-border flex items-center justify-end pr-2">
                  <div className="w-4 h-4 rounded-full border-2 border-vault-primary" />
                </div>
                <div className="vault-door-right absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-vault-card to-vault-border border-l border-vault-border flex items-center justify-start pl-2">
                  <div className="w-4 h-4 rounded-full border-2 border-vault-primary" />
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl">🔓</span>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-vault-danger mb-2">Vault Unlocked</h2>
            <p className="text-vault-text mb-6">The dead man's switch has been triggered.<br/>Beneficiary access is now enabled.</p>
            <button
              onClick={() => setStatus({ ...status, isUnlocked: false })}
              className="px-6 py-2.5 bg-vault-card border border-vault-border text-vault-text-bright rounded-lg hover:bg-vault-card-hover transition"
            >
              View Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-vault-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-vault-primary/10 flex items-center justify-center">
            <svg className="w-4 h-4 text-vault-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-vault-text-bright">{status.name}</h1>
            <p className="text-xs text-vault-text">Vault #{session.vaultId}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-vault-card transition"
          >
            <svg className="w-5 h-5 text-vault-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
            <span className="absolute top-1 right-1 w-2 h-2 bg-vault-primary rounded-full" />
          </button>
          <button onClick={handleLogout} className="text-sm text-vault-text hover:text-vault-text-bright transition">
            Logout
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Main content */}
        <main className="flex-1 p-6">
          {/* Timer + Stats Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <div className="lg:col-span-2">
              <VaultTimer
                status={status}
                onCheckIn={handleCheckIn}
                onSimulate={handleSimulateUnlock}
              />
            </div>
            <div className="space-y-4">
              <div className="bg-vault-card border border-vault-border rounded-xl p-4">
                <div className="text-sm text-vault-text mb-1">Secrets Stored</div>
                <div className="text-2xl font-bold text-vault-text-bright">{status.secretsCount}</div>
              </div>
              <div className="bg-vault-card border border-vault-border rounded-xl p-4">
                <div className="text-sm text-vault-text mb-1">Beneficiaries</div>
                <div className="text-2xl font-bold text-vault-text-bright">
                  {status.beneficiariesCount} <span className="text-sm font-normal text-vault-text">/ {status.sharesCount}</span>
                </div>
              </div>
              <div className="bg-vault-card border border-vault-border rounded-xl p-4">
                <div className="text-sm text-vault-text mb-1">Threshold</div>
                <div className="text-2xl font-bold text-vault-primary">
                  {status.threshold} of {status.sharesCount}
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-4 bg-vault-card rounded-lg p-1 w-fit">
            {['secrets', 'beneficiaries'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition ${
                  activeTab === tab
                    ? 'bg-vault-primary text-white'
                    : 'text-vault-text hover:text-vault-text-bright'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'secrets' && (
            <div className="space-y-4 animate-fade-in-up">
              <SecretForm session={session} onAdded={refresh} />
              {secrets.length > 0 && (
                <div className="space-y-2">
                  {secrets.map((s) => (
                    <div key={s.id} className="bg-vault-card border border-vault-border rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-vault-text-bright">{s.label}</div>
                        <div className="text-xs font-mono text-vault-text/60 mt-1">CID: {s.cid}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-vault-success" />
                        <span className="text-xs text-vault-success">Encrypted</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {secrets.length === 0 && (
                <p className="text-center text-vault-text/50 py-8">No secrets yet. Add your first secret above.</p>
              )}
            </div>
          )}

          {activeTab === 'beneficiaries' && (
            <div className="space-y-4 animate-fade-in-up">
              <BeneficiaryForm session={session} onAdded={refresh} assignedCount={beneficiaries.length} />
              {beneficiaries.length > 0 && (
                <div className="space-y-2">
                  {beneficiaries.map((b) => (
                    <div key={b.id} className="bg-vault-card border border-vault-border rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-vault-text-bright">{b.name}</div>
                        <div className="text-xs text-vault-text/60 mt-1">{b.email || 'No email'}</div>
                      </div>
                      <div className="px-3 py-1 bg-vault-primary/10 text-vault-primary text-sm rounded-full font-mono">
                        Share #{b.share_index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Notification Panel */}
        {showNotifications && (
          <NotificationPanel vaultId={session.vaultId} onClose={() => setShowNotifications(false)} />
        )}
      </div>
    </div>
  );
}
