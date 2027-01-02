// TEMPORAIRE, pour les tests : simule l'utilisateur 1 connecté.
module.exports = (req, res, next) => {
    req.user = { id: 1 };
    next();
  };