/**
 * JWT & Cookie Utilities
 * Access token expires in 15 minutes.
 * Refresh token expires in 7 days.
 * Cookies are httpOnly, sameSite=strict, and secure in production.
 */

const jwt = require('jsonwebtoken');

const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: '15m'
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: '7d'
  });
};

const isProduction = process.env.NODE_ENV === 'production';
const isCrossSite = process.env.COOKIE_CROSS_SITE === 'true' || isProduction;

const getAccessCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction || isCrossSite,
  sameSite: isCrossSite ? 'none' : 'strict',
  maxAge: 15 * 60 * 1000 // 15 minutes
});

const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction || isCrossSite,
  sameSite: isCrossSite ? 'none' : 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
});

const getClearCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction || isCrossSite,
  sameSite: isCrossSite ? 'none' : 'strict'
});

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  getAccessCookieOptions,
  getRefreshCookieOptions,
  getClearCookieOptions
};
