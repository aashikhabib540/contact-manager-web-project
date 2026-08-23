/**
 * Middleware to protect routes that require user authentication.
 * Checks for a valid userId stored in the Express session.
 */
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: No active session found. Please log in.',
    });
  }
  next();
};

module.exports = { requireAuth };
