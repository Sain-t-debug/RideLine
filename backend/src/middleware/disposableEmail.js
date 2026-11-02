/**
 * Disposable Email Blocker Middleware
 * Rejects registration and driver creation attempts that use temporary or disposable email domains.
 * Checks root domains and subdomains (e.g., sub.mailinator.com -> mailinator.com).
 * Includes additional domains defined in ADDITIONAL_BLOCKED_DOMAINS environment variable.
 */

const path = require('path');
const dotenv = require('dotenv');

// Ensure environment variables are loaded regardless of process launch directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const disposableDomains = require('disposable-email-domains');

// Base set of disposable domains from package
const baseBlockedSet = new Set(disposableDomains.map((d) => d.toLowerCase().trim()));

/**
 * Returns active set of blocked domains, merging package defaults with env configurations.
 */
const getBlockedDomainsSet = () => {
  const merged = new Set(baseBlockedSet);
  if (process.env.ADDITIONAL_BLOCKED_DOMAINS) {
    const extras = process.env.ADDITIONAL_BLOCKED_DOMAINS.split(',').map((d) => d.trim().toLowerCase());
    for (const d of extras) {
      if (d) merged.add(d);
    }
  }
  return merged;
};

/**
 * Checks if a given domain or any of its parent domains is in the blocked list.
 * e.g., 'mail.tempmail.com' -> checks 'mail.tempmail.com', 'tempmail.com'
 */
const isDomainDisposable = (domain) => {
  if (!domain || typeof domain !== 'string') return false;
  const normalized = domain.toLowerCase().trim();
  const parts = normalized.split('.');
  if (parts.length < 2) return false;

  const blockedSet = getBlockedDomainsSet();

  for (let i = 0; i < parts.length - 1; i++) {
    const candidate = parts.slice(i).join('.');
    if (blockedSet.has(candidate)) {
      return true;
    }
  }
  return false;
};

const blockDisposableEmail = (req, res, next) => {
  const email = req.body?.email;

  if (!email || typeof email !== 'string') {
    return next(); // Let express-validator handle missing/invalid type
  }

  const parts = email.split('@');
  if (parts.length !== 2) {
    return res.status(400).json({ success: false, message: 'Invalid email address format.' });
  }

  const domain = parts[1].toLowerCase().trim();

  if (isDomainDisposable(domain)) {
    return res.status(400).json({
      success: false,
      message: 'Please use a permanent email address.'
    });
  }

  next();
};

module.exports = { blockDisposableEmail, isDomainDisposable };
