const crypto = require('crypto');
const { stmts } = require('./db');

let heliaNode = null;
let heliaStrings = null;
let useHelia = false;

async function initIPFS() {
  try {
    const { createHelia } = await import('helia');
    const { strings } = await import('@helia/strings');
    heliaNode = await createHelia();
    heliaStrings = strings(heliaNode);
    useHelia = true;
    console.log('[IPFS] Helia node initialized successfully');
  } catch (err) {
    console.warn('[IPFS] Helia init failed, using SQLite fallback:', err.message);
    useHelia = false;
  }
}

async function addToIPFS(data) {
  if (useHelia && heliaStrings) {
    const cid = await heliaStrings.add(data);
    return cid.toString();
  }
  // Fallback: store in SQLite with a generated CID-like identifier
  const fakeCid = 'Qm' + crypto.randomBytes(22).toString('hex');
  stmts.insertIPFSFallback.run(fakeCid, data);
  return fakeCid;
}

async function getFromIPFS(cidStr) {
  if (useHelia && heliaStrings) {
    const { CID } = await import('multiformats/cid');
    const cid = CID.parse(cidStr);
    return await heliaStrings.get(cid);
  }
  // Fallback: read from SQLite
  const row = stmts.getIPFSFallback.get(cidStr);
  if (!row) throw new Error(`CID not found: ${cidStr}`);
  return row.data;
}

function isHeliaActive() {
  return useHelia;
}

module.exports = { initIPFS, addToIPFS, getFromIPFS, isHeliaActive };
