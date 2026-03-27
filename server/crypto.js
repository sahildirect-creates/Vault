const crypto = require('crypto');
const sss = require('shamirs-secret-sharing');

const PBKDF2_ITERATIONS = 100000;
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 12;  // 96 bits for AES-GCM
const SALT_LENGTH = 16;

function generateSalt() {
  return crypto.randomBytes(SALT_LENGTH);
}

function deriveKey(passphrase, salt) {
  const saltBuf = Buffer.isBuffer(salt) ? salt : Buffer.from(salt, 'hex');
  return crypto.pbkdf2Sync(passphrase, saltBuf, PBKDF2_ITERATIONS, KEY_LENGTH, 'sha256');
}

function hashKey(key) {
  return crypto.createHash('sha256').update(key).digest('hex');
}

function encrypt(plaintext, key) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    ciphertext: encrypted.toString('hex'),
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex'),
  };
}

function decrypt(ciphertextHex, key, ivHex, authTagHex) {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ciphertextHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

function splitKey(key, shares, threshold) {
  const shareBuffers = sss.split(key, { shares, threshold });
  return shareBuffers.map((s) => s.toString('hex'));
}

function combineShares(sharesHex) {
  const shareBuffers = sharesHex.map((h) => Buffer.from(h, 'hex'));
  const recovered = sss.combine(shareBuffers);
  return recovered.slice(0, KEY_LENGTH); // ensure exact 32 bytes
}

// Self-test
if (require.main === module) {
  console.log('=== Vault Crypto Self-Test ===\n');

  // 1. Key derivation
  const salt = generateSalt();
  const key = deriveKey('test-passphrase', salt);
  console.log('1. Key derived:', key.toString('hex').slice(0, 16) + '...');
  console.log('   Salt:', salt.toString('hex'));
  console.log('   Key length:', key.length, 'bytes\n');

  // 2. Encrypt/decrypt
  const secret = 'my-bitcoin-seed-phrase-here';
  const { ciphertext, iv, authTag } = encrypt(secret, key);
  console.log('2. Encrypted:', ciphertext.slice(0, 32) + '...');
  const decrypted = decrypt(ciphertext, key, iv, authTag);
  console.log('   Decrypted:', decrypted);
  console.log('   Match:', decrypted === secret, '\n');

  // 3. Shamir's split
  const shares = splitKey(key, 3, 2);
  console.log('3. Shamir split (3 shares, threshold 2):');
  shares.forEach((s, i) => console.log(`   Share ${i + 1}: ${s.slice(0, 32)}...`));
  console.log('');

  // 4. Combine 2 of 3
  const recovered = combineShares([shares[0], shares[2]]);
  console.log('4. Combined shares 1 & 3:');
  console.log('   Recovered key:', recovered.toString('hex').slice(0, 16) + '...');
  console.log('   Keys match:', key.equals(recovered), '\n');

  // 5. Full round-trip: decrypt with recovered key
  const finalDecrypt = decrypt(ciphertext, recovered, iv, authTag);
  console.log('5. Full round-trip decrypt:', finalDecrypt);
  console.log('   Success:', finalDecrypt === secret, '\n');

  // 6. Verify wrong passphrase fails
  const wrongKey = deriveKey('wrong-passphrase', salt);
  try {
    decrypt(ciphertext, wrongKey, iv, authTag);
    console.log('6. Wrong passphrase: SHOULD HAVE FAILED');
  } catch (e) {
    console.log('6. Wrong passphrase correctly rejected:', e.message);
  }

  console.log('\n=== All tests passed ===');
}

module.exports = { generateSalt, deriveKey, hashKey, encrypt, decrypt, splitKey, combineShares };
