import { useState } from 'react';
import { api } from '../lib/api';

export default function SecretForm({ session, onAdded }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [plaintext, setPlaintext] = useState('');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState(null); // 'encrypting' | 'uploading' | 'done'
  const [lastCid, setLastCid] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Animation phases
    setPhase('encrypting');
    await new Promise((r) => setTimeout(r, 800));
    setPhase('uploading');

    try {
      const data = await api.addSecret({
        vaultId: session.vaultId,
        passphrase: session.passphrase,
        label,
        plaintext,
      });
      setPhase('done');
      setLastCid(data.cid);
      await new Promise((r) => setTimeout(r, 1200));
      setLabel('');
      setPlaintext('');
      setPhase(null);
      setOpen(false);
      onAdded();
    } catch (err) {
      setError(err.message);
      setPhase(null);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full py-3 border-2 border-dashed border-vault-border rounded-xl text-vault-text hover:text-vault-primary hover:border-vault-primary/40 transition"
      >
        + Add Secret
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-vault-card border border-vault-border rounded-xl p-5 animate-fade-in-up">
      {/* Encryption animation overlay */}
      {phase && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <div className={`p-3 text-center text-sm font-medium ${phase === 'done' ? 'bg-vault-success/10 text-vault-success' : 'bg-vault-primary/10 text-vault-primary animate-shimmer'}`}>
            {phase === 'encrypting' && '🔐 Encrypting with AES-256-GCM...'}
            {phase === 'uploading' && '📡 Uploading encrypted blob to IPFS...'}
            {phase === 'done' && (
              <>
                ✓ Stored on IPFS
                <span className="block font-mono text-xs mt-1 opacity-75">CID: {lastCid}</span>
              </>
            )}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-sm text-vault-text mb-1">Secret Label</label>
          <input
            type="text" value={label} onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g., Bitcoin Seed Phrase"
            className="w-full px-3 py-2 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition text-sm"
            required disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm text-vault-text mb-1">Secret Content</label>
          <textarea
            value={plaintext} onChange={(e) => setPlaintext(e.target.value)}
            placeholder="Paste your secret here. It will be encrypted before leaving this form."
            rows={3}
            className="w-full px-3 py-2 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition text-sm font-mono resize-none"
            required disabled={loading}
          />
        </div>
        {error && <p className="text-sm text-vault-danger">{error}</p>}
        <div className="flex gap-2">
          <button
            type="submit" disabled={loading}
            className="flex-1 py-2 bg-vault-primary hover:bg-vault-primary-hover text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Encrypt & Store'}
          </button>
          <button
            type="button" onClick={() => { setOpen(false); setPhase(null); setError(''); }}
            disabled={loading}
            className="px-4 py-2 bg-vault-bg border border-vault-border text-vault-text text-sm rounded-lg hover:bg-vault-card-hover transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
