import { useState } from 'react';
import { api } from '../lib/api';

export default function BeneficiaryForm({ session, onAdded, assignedCount }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [benPassphrase, setBenPassphrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const availableShares = session.shares || [];
  const nextShareIndex = assignedCount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (nextShareIndex >= availableShares.length) {
      setError('All shares have been assigned');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.addBeneficiary({
        vaultId: session.vaultId,
        name,
        email: email || undefined,
        beneficiaryPassphrase: benPassphrase,
        shareHex: availableShares[nextShareIndex],
        shareIndex: nextShareIndex,
      });
      setName('');
      setEmail('');
      setBenPassphrase('');
      setOpen(false);
      onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (nextShareIndex >= availableShares.length && !open) {
    return (
      <div className="py-3 px-4 bg-vault-success/10 border border-vault-success/20 rounded-xl text-vault-success text-sm text-center">
        All {availableShares.length} shares assigned to beneficiaries
      </div>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full py-3 border-2 border-dashed border-vault-border rounded-xl text-vault-text hover:text-vault-primary hover:border-vault-primary/40 transition"
      >
        + Add Beneficiary (Share #{nextShareIndex + 1} of {availableShares.length})
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-vault-card border border-vault-border rounded-xl p-5 animate-fade-in-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-vault-text-bright">Add Beneficiary</h3>
        <span className="px-2 py-0.5 bg-vault-primary/10 text-vault-primary text-xs rounded-full font-mono">
          Share #{nextShareIndex + 1}
        </span>
      </div>
      <div className="space-y-3">
        <div>
          <label className="block text-sm text-vault-text mb-1">Name</label>
          <input
            type="text" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Alice"
            className="w-full px-3 py-2 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition text-sm"
            required disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm text-vault-text mb-1">Email (optional)</label>
          <input
            type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="alice@example.com"
            className="w-full px-3 py-2 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition text-sm"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm text-vault-text mb-1">Beneficiary Access Passphrase</label>
          <input
            type="password" value={benPassphrase} onChange={(e) => setBenPassphrase(e.target.value)}
            placeholder="Passphrase for this beneficiary to access their share"
            className="w-full px-3 py-2 bg-vault-bg border border-vault-border rounded-lg text-vault-text-bright placeholder:text-vault-text/40 focus:outline-none focus:border-vault-primary transition text-sm"
            required disabled={loading}
          />
        </div>
        {error && <p className="text-sm text-vault-danger">{error}</p>}
        <div className="flex gap-2">
          <button
            type="submit" disabled={loading}
            className="flex-1 py-2 bg-vault-primary hover:bg-vault-primary-hover text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Assign Share'}
          </button>
          <button
            type="button" onClick={() => { setOpen(false); setError(''); }}
            className="px-4 py-2 bg-vault-bg border border-vault-border text-vault-text text-sm rounded-lg hover:bg-vault-card-hover transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
