const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Vault
  createVault: (body) => request('/vault/create', { method: 'POST', body }),
  unlockVault: (body) => request('/vault/unlock', { method: 'POST', body }),
  checkIn: (body) => request('/vault/check-in', { method: 'POST', body }),
  triggerUnlock: (body) => request('/vault/trigger-unlock', { method: 'POST', body }),
  vaultStatus: (id) => request(`/vault/status/${id}`),

  // Secrets
  addSecret: (body) => request('/secrets/add', { method: 'POST', body }),
  listSecrets: (vaultId) => request(`/secrets/list/${vaultId}`),

  // Beneficiaries
  addBeneficiary: (body) => request('/beneficiaries/add', { method: 'POST', body }),
  listBeneficiaries: (vaultId) => request(`/beneficiaries/list/${vaultId}`),
  accessBeneficiary: (body) => request('/beneficiaries/access', { method: 'POST', body }),
  combineShares: (body) => request('/beneficiaries/combine', { method: 'POST', body }),

  // Notifications
  getNotifications: (vaultId) => request(`/notifications/${vaultId}`),
};
