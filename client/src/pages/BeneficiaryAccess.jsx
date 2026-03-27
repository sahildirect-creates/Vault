import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function BeneficiaryAccess() {
  const navigate = useNavigate();
  const [step, setStep] = useState('auth'); // 'auth' | 'share' | 'combine' | 'revealed'
  const [vaultId, setVaultId] = useState('');
  const [name, setName] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [shareData, setShareData] = useState(null);
  const [collectedShares, setCollectedShares] = useState([]);
  const [newShare, setNewShare] = useState('');
  const [decryptedSecrets, setDecryptedSecrets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAccess = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.accessBeneficiary({
        vaultId: Number(vaultId),
        name,
        passphrase,
      });
      setShareData(data);
      setCollectedShares([data.shareHex]);
      setStep('share');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addShare = () => {
    if (newShare.trim() && !collectedShares.includes(newShare.trim())) {
      setCollectedShares([...collectedShares, newShare.trim()]);
      setNewShare('');
    }
  };

  const handleCombine = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.combineShares({
        vaultId: Number(vaultId),
        shares: collectedShares,
      });
      setDecryptedSecrets(data.secrets);
      setStep('revealed');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-vault-bg flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-lg">
        {/* Back */}
        <button onClick={() => navigate('/')} className="text-sm text-vault-text/50 hover:text-vault-text mb-6 transition">
          ← Back to home
        </button>

        {/* Auth step */}
        {step === 'auth' && (
          <div className="animate-fade-in-up">
            <div className="bg-vault-card border border-vault-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-vault-primary/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-vault-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-vault-text-bright">Beneficiary Access</h2>
                  <p className="text-xs text-vault-text">Retrieve your share from an unlocked vault</p>
                </div>
              </div>

              <form onSubmit={handleAccess} className="space-y-4">
                <div>
                  <label className="block text-sm text-vault-text mb-1">Vault ID</label>
                  <input
                    type="number" value={vaultId} onChange={(e) => setVaultId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright focus:outline-none focus:border-vault-primary transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-vault-text mb-1">Your Name</label>
                  <input
                    type="text" value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="As registered by vault owner"
                    className="w-full px-4 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-vault-text mb-1">Your Access Passphrase</label>
                  <input
                    type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)}
                    className="w-full px-4 py-2.5 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright focus:outline-none focus:border-vault-primary transition"
                    required
                  />
                </div>
                {error && <p className="text-sm text-vault-danger">{error}</p>}
                <button
                  type="submit" disabled={loading}
                  className="w-full py-2.5 bg-vault-primary hover:bg-vault-primary-hover text-white font-medium rounded-lg transition disabled:opacity-50"
                >
                  {loading ? 'Accessing...' : 'Access Vault'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Share retrieved */}
        {step === 'share' && shareData && (
          <div className="animate-fade-in-up space-y-4">
            <div className="bg-vault-card border border-vault-border rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-3 h-3 rounded-full bg-vault-success animate-pulse-dot" />
                <h2 className="text-lg font-semibold text-vault-success">Share Retrieved</h2>
              </div>
              <p className="text-sm text-vault-text mb-3">
                You are share #{shareData.shareIndex + 1}. Need {shareData.threshold} of {shareData.totalShares} shares to decrypt.
              </p>
              <div className="bg-vault-bg border border-vault-border rounded-lg p-3 font-mono text-xs text-vault-primary break-all">
                {shareData.shareHex}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(shareData.shareHex)}
                className="mt-2 text-xs text-vault-text hover:text-vault-primary transition"
              >
                Copy to clipboard
              </button>
            </div>

            {/* Combine shares */}
            <div className="bg-vault-card border border-vault-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-vault-text-bright mb-4">Combine Shares</h3>
              <p className="text-sm text-vault-text mb-4">
                Collected {collectedShares.length} of {shareData.threshold} required shares.
              </p>

              {/* Collected shares list */}
              <div className="space-y-2 mb-4">
                {collectedShares.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 bg-vault-bg border border-vault-border rounded-lg p-2">
                    <span className="w-2 h-2 rounded-full bg-vault-success" />
                    <span className="font-mono text-xs text-vault-text truncate flex-1">{s.slice(0, 40)}...</span>
                    <span className="text-xs text-vault-text/50">Share {i + 1}</span>
                  </div>
                ))}
              </div>

              {/* Add another share */}
              {collectedShares.length < shareData.threshold && (
                <div className="flex gap-2 mb-4">
                  <input
                    type="text" value={newShare} onChange={(e) => setNewShare(e.target.value)}
                    placeholder="Paste another beneficiary's share"
                    className="flex-1 px-3 py-2 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright font-mono text-xs focus:outline-none focus:border-vault-primary transition"
                  />
                  <button
                    onClick={addShare}
                    className="px-4 py-2 bg-vault-card-hover border border-vault-border text-vault-text-bright text-sm rounded-lg hover:bg-vault-border transition"
                  >
                    Add
                  </button>
                </div>
              )}

              {error && <p className="text-sm text-vault-danger mb-2">{error}</p>}

              <button
                onClick={handleCombine}
                disabled={loading || collectedShares.length < shareData.threshold}
                className="w-full py-2.5 bg-vault-primary hover:bg-vault-primary-hover text-white font-medium rounded-lg transition disabled:opacity-50"
              >
                {loading ? 'Reconstructing Key...' : `Reconstruct Master Key (${collectedShares.length}/${shareData.threshold})`}
              </button>
            </div>
          </div>
        )}

        {/* Secrets revealed */}
        {step === 'revealed' && (
          <div className="animate-fade-in-up space-y-4">
            {/* Vault open animation */}
            <div className="relative w-full h-32 mb-4">
              <div className="absolute inset-0 bg-vault-card border border-vault-border rounded-2xl overflow-hidden">
                <div className="vault-door-left absolute left-0 top-0 w-1/2 h-full bg-gradient-to-r from-vault-card to-vault-border border-r border-vault-border" />
                <div className="vault-door-right absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-vault-card to-vault-border border-l border-vault-border" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl">🔓</span>
                  <p className="text-xs text-vault-success font-medium mt-1">Decrypted</p>
                </div>
              </div>
            </div>

            <div className="bg-vault-card border border-vault-success/30 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-vault-success mb-1">Secrets Recovered</h2>
              <p className="text-sm text-vault-text mb-4">
                Master key reconstructed from {collectedShares.length} Shamir shares. {decryptedSecrets.length} secret(s) decrypted.
              </p>
            </div>

            {decryptedSecrets.map((secret) => (
              <div key={secret.id} className="bg-vault-card border border-vault-border rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-vault-text-bright">{secret.label}</h3>
                  <span className="text-xs font-mono text-vault-text/40">CID: {secret.cid.slice(0, 12)}...</span>
                </div>
                <div className="bg-vault-bg border border-vault-border rounded-lg p-4 font-mono text-sm text-vault-success break-all">
                  {secret.plaintext}
                </div>
              </div>
            ))}

            {decryptedSecrets.length === 0 && (
              <div className="bg-vault-card border border-vault-border rounded-2xl p-6 text-center">
                <p className="text-vault-text">No secrets were stored in this vault.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
