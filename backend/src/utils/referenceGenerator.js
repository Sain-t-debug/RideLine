/**
 * Generates random booking reference codes (RL-XXXXXX)
 * Uses crypto.randomBytes for cryptographic unpredictability.
 */

const crypto = require('crypto');

const generateBookingReference = () => {
  // 3 random bytes converted to hex creates exactly 6 characters (e.g. 'A1F39B')
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `RL-${randomChars}`;
};

module.exports = { generateBookingReference };
