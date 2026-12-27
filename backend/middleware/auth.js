const jwt = require('jsonwebtoken');

// Vérifie le token et remplit req.user = { id, role }
function authenticate(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token manquant' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: payload.id, role: payload.role };
  } catch (e) {
    return res.status(401).json({ message: 'Token invalide ou expiré' });
  }
  next();
}

// À placer après authenticate. Exemple : authorize('admin')
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
