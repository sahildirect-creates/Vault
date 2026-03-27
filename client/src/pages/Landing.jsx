import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function Landing() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(null); // 'create' | 'access'
  const [name, setName] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [vaultId, setVaultId] = useState('');
  const [hours, setHours] = useState(24);
  const [sharesCount, setSharesCount] = useState(3);
  const [threshold, setThreshold] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.createVault({
        name,
        passphrase,
        checkInIntervalHours: hours,
        shares: sharesCount,
        threshold,
      });
      // Store vault session data
      sessionStorage.setItem('vault', JSON.stringify({
        vaultId: data.vaultId,
        passphrase,
        shares: data.shares,
        threshold: data.threshold,
      }));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAccess = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.unlockVault({ vaultId: Number(vaultId), passphrase });
      sessionStorage.setItem('vault', JSON.stringify({
        vaultId: data.vaultId,
        passphrase,
        shares: [],
        threshold: data.threshold,
      }));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-vault-bg flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="animate-fade-in-up max-w-2xl text-center">
          {/* Vault icon */}
          <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-vault-primary/10 border border-vault-primary/20">
            <svg className="w-10 h-10 text-vault-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-vault-text-bright mb-4 tracking-tight">
            Your Digital Afterlife,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-vault-primary to-purple-400">
              Secured
            </span>
          </h1>
          <p className="text-lg text-vault-text mb-2">
            Client-side encrypted. IPFS-stored. Zero trust.
          </p>
          <p className="text-sm text-vault-text/60 mb-10">
            A dead man's switch for your passwords, seed phrases, and digital secrets.
            If you go silent, your beneficiaries inherit — cryptographically.
          </p>

          {/* CTAs */}
          {!mode && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setMode('create')}
                className="px-8 py-3.5 bg-vault-primary hover:bg-vault-primary-hover text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-vault-primary/25"
              >
                Create Vault
              </button>
              <button
                onClick={() => setMode('access')}
                className="px-8 py-3.5 bg-vault-card hover:bg-vault-card-hover text-vault-text-bright font-medium rounded-xl border border-vault-border transition-all duration-200"
              >
                Access Vault
              </button>
            </div>
          )}

          {/* Create form */}
          {mode === 'create' && (
            <form onSubmit={handleCreate} className="mt-2 max-w-md mx-auto text-left animate-fade-in-up">
              <div className="bg-vault-card border border-vault-border rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-vault-text-bright">Create New Vault</h2>
                <div>
                  <label className="block text-sm text-vault-text mb-1">Vault Name</label>
                  <input
                    type="text" value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="My Digital Legacy"
                    className="w-full px-4 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-vault-text mb-1">Master Passphrase</label>
                  <input
                    type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Enter a strong passphrase"
                    className="w-full px-4 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm text-vault-text mb-1">Check-in (hrs)</label>
                    <input
                      type="number" value={hours} onChange={(e) => setHours(Number(e.target.value))}
                      min={1}
                      className="w-full px-3 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright focus:outline-none focus:border-vault-primary transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-vault-text mb-1">Shares</label>
                    <input
                      type="number" value={sharesCount} onChange={(e) => setSharesCount(Number(e.target.value))}
                      min={2} max={10}
                      className="w-full px-3 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright focus:outline-none focus:border-vault-primary transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-vault-text mb-1">Threshold</label>
                    <input
                      type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))}
                      min={2} max={sharesCount}
                      className="w-full px-3 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright focus:outline-none focus:border-vault-primary transition"
                    />
                  </div>
                </div>
                <p className="text-xs text-vault-text/60">
                  Shamir's Secret Sharing: {threshold} of {sharesCount} beneficiaries needed to reconstruct your master key.
                </p>
                {error && <p className="text-sm text-vault-danger">{error}</p>}
                <div className="flex gap-3">
                  <button
                    type="submit" disabled={loading}
                    className="flex-1 py-2.5 bg-vault-primary hover:bg-vault-primary-hover text-white font-medium rounded-lg transition disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Vault'}
                  </button>
                  <button
                    type="button" onClick={() => { setMode(null); setError(''); }}
                    className="px-4 py-2.5 bg-vault-bg border border-vault-border text-vault-text rounded-lg hover:bg-vault-card-hover transition"
                  >
                    Back
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Access form */}
          {mode === 'access' && (
            <form onSubmit={handleAccess} className="mt-2 max-w-md mx-auto text-left animate-fade-in-up">
              <div className="bg-vault-card border border-vault-border rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-vault-text-bright">Access Existing Vault</h2>
                <div>
                  <label className="block text-sm text-vault-text mb-1">Vault ID</label>
                  <input
                    type="number" value={vaultId} onChange={(e) => setVaultId(e.target.value)}
                    placeholder="1"
                    className="w-full px-4 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-vault-text mb-1">Master Passphrase</label>
                  <input
                    type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Enter your passphrase"
                    className="w-full px-4 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition"
                    required
                  />
                </div>
                {error && <p className="text-sm text-vault-danger">{error}</p>}
                <div className="flex gap-3">
                  <button
                    type="submit" disabled={loading}
                    className="flex-1 py-2.5 bg-vault-primary hover:bg-vault-primary-hover text-white font-medium rounded-lg transition disabled:opacity-50"
                  >
                    {loading ? 'Unlocking...' : 'Unlock Vault'}
                  </button>
                  <button
                    type="button" onClick={() => { setMode(null); setError(''); }}
                    className="px-4 py-2.5 bg-vault-bg border border-vault-border text-vault-text rounded-lg hover:bg-vault-card-hover transition"
                  >
                    Back
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Beneficiary link */}
      <div className="text-center pb-4">
        <button
          onClick={() => navigate('/beneficiary')}
          className="text-sm text-vault-text/50 hover:text-vault-primary transition"
        >
          Are you a beneficiary? Access your inheritance →
        </button>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 border-t border-vault-border">
        <p className="text-xs text-vault-text/40">
          Powered by <span className="text-vault-primary/60">IPFS</span> &{' '}
          <span className="text-vault-primary/60">Protocol Labs</span> infrastructure
        </p>
      </footer>
    </div>
  );
}
