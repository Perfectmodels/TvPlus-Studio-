'use strict';

const ALLOWED_ORIGIN = 'https://perfectmodels.github.io';
const VERCEL_HOST = 'tvplusstudio-gray.vercel.app';

function isPagesOrigin(req) {
  return String(req.headers?.origin || '') === ALLOWED_ORIGIN
    && String(req.headers?.host || '').toLowerCase() === VERCEL_HOST;
}

function applyCors(req, res) {
  const origin = String(req.headers?.origin || '');
  const allowed = origin === ALLOWED_ORIGIN;
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') {
    res.status(allowed ? 204 : 403);
    if (typeof res.end === 'function') res.end();
    return true;
  }
  return false;
}

module.exports = { applyCors, isPagesOrigin };
