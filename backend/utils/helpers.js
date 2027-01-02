exports.positif = (n) => Number.isInteger(n) && n > 0;
exports.erreur = (status, message) => Object.assign(new Error(message), { status });
