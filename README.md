# Vault — Dead Man's Switch for Digital Inheritance

> Encrypt your secrets. Assign beneficiaries. If you go silent, they inherit — cryptographically.

## What is Vault?

Vault is a digital inheritance system that uses a **dead man's switch** mechanism. Users store encrypted secrets (passwords, seed phrases, private messages), assign beneficiaries, and set an inactivity timer. If the user doesn't check in within their configured window, the vault unlocks and beneficiaries can reconstruct the master key using **Shamir's Secret Sharing** to decrypt the secrets stored on **IPFS**.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      VAULT OWNER                         │
│                                                          │
│  1. Creates vault with master passphrase                 │
│  2. Adds secrets (encrypted with AES-256-GCM)            │
│  3. Assigns beneficiaries (each gets a Shamir share)     │
│  4. Checks in periodically to keep vault locked          │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    EXPRESS SERVER                         │
│                                                          │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  SQLite   │  │   Helia/IPFS │  │  Shamir's Secret  │  │
│  │  Database │  │  Blockstore  │  │    Sharing (SSS)  │  │
│  └──────────┘  └──────────────┘  └───────────────────┘  │
│                                                          │
│  Timer: checks every 60s if owner has gone inactive      │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼  (when dead man's switch triggers)
┌─────────────────────────────────────────────────────────┐
│                   BENEFICIARIES                          │
│                                                          │
│  1. Each enters their access passphrase                  │
│  2. Receives their decrypted Shamir share                │
│  3. When threshold shares collected → master key rebuilt  │
│  4. Secrets fetched from IPFS and decrypted              │
└─────────────────────────────────────────────────────────┘
```

## How Encryption Works

1. **Key Derivation**: Master passphrase → PBKDF2 (100,000 iterations, SHA-256) → 256-bit AES key
2. **Secret Encryption**: Each secret → AES-256-GCM (random 96-bit IV) → encrypted blob
3. **IPFS Storage**: Encrypted blob → Helia IPFS node → content-addressed CID
4. **Key Splitting**: Master key → Shamir's Secret Sharing → N shares (configurable threshold)
5. **Share Protection**: Each beneficiary's share → encrypted with their own passphrase (separate PBKDF2 + AES-GCM)
6. **Reconstruction**: threshold shares → Shamir's combine → master key → decrypt secrets from IPFS

**The server never stores the master key.** It only stores:
- A hash of the derived key (for authentication)
- Encrypted secret blobs (on IPFS, referenced by CID)
- Encrypted Shamir shares (one per beneficiary)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | SQLite (better-sqlite3) |
| Encryption | Node.js crypto (PBKDF2 + AES-256-GCM) |
| Secret Sharing | shamirs-secret-sharing |
| Storage | Helia (IPFS JavaScript implementation) |

## IPFS Integration

Vault uses **Helia**, the official JavaScript IPFS implementation by Protocol Labs. Encrypted secret blobs are stored as content-addressed data on IPFS, referenced by their CID (Content Identifier). This means:

- **Immutability**: Once stored, encrypted data cannot be tampered with
- **Content addressing**: Data is identified by what it is, not where it is
- **Decentralization**: No single point of failure for secret storage

If Helia initialization fails, Vault falls back to local SQLite storage with simulated CIDs, ensuring the demo always works.

## Run Locally

```bash
# Clone and install
git clone <repo-url>
cd Vault_Hackathon
npm install
cd client && npm install && cd ..

# Start both servers (Express + Vite)
npm run dev

# Open http://localhost:5173
```

### Verify crypto module independently:
```bash
node server/crypto.js
# Runs: key derivation → encrypt → Shamir split → combine → decrypt → verify
```

## Demo Flow

1. **Create Vault** — set name, passphrase, check-in interval, shares/threshold (e.g., 2-of-3)
2. **Add Secrets** — watch encryption + IPFS upload animation, see real CID
3. **Add Beneficiaries** — assign Shamir shares to each, protected by their own passphrase
4. **Check In** — reset the dead man's switch timer
5. **Simulate Inactivity** — trigger vault unlock (demo button)
6. **Beneficiary Access** — navigate to /beneficiary, enter credentials
7. **Retrieve Share** — see your Shamir share
8. **Combine Shares** — paste threshold number of shares
9. **Secrets Revealed** — master key reconstructed, secrets decrypted from IPFS

## What's Next

- **Smart Contract Time-locks**: Replace server-side timer with on-chain time-lock contracts (Filecoin/Ethereum)
- **Client-side Encryption**: Move all crypto to the browser (WASM Shamir's implementation)
- **Multi-sig Wallets**: Integrate with hardware wallets for share custody
- **Filecoin Storage Deals**: Store encrypted blobs on Filecoin for long-term persistence
- **Mobile App**: Native check-in via biometrics
- **Email/SMS Notifications**: Real beneficiary notifications on vault unlock
- **Encrypted File Storage**: Support for documents, photos, videos — not just text secrets
- **Social Recovery**: Integrate with ENS/decentralized identity for beneficiary verification

## License

MIT

---

Built for the **PL Genesis Hackathon** — Infrastructure & Digital Rights track.

Powered by [IPFS](https://ipfs.tech) & [Protocol Labs](https://protocol.ai) infrastructure.
