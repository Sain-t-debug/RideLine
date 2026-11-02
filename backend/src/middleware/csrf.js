/**
 * CSRF Protection Middleware
 * Requires the 'X-Requested-With' header on state-changing requests (POST, PUT, PATCH, DELETE).
 * Browsers do not send custom headers on standard cross-origin form submissions,
 * which pairs with SameSite=Strict cookies to provide robust CSRF defense.
 */

const validateCsrfHeader = (req, res, next) => {
  const stateChangingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

  if (stateChangingMethods.includes(req.method.toUpperCase())) {
    const xRequestedWith = req.headers['x-requested-with'];
    if (!xRequestedWith) {
      return res.status(403).json({
        success: false,
        message: 'Security check failed: Missing required X-Requested-With header.'
      });
    }
  }

  next();
};

module.exports = { validateCsrfHeader };
