module.exports = {
  secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
  expiresIn: process.env.JWT_EXPIRY || '24h',
  issuer: 'innercircle-backend',
  audience: 'innercircle-app',
};
