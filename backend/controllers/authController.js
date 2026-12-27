const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const validName = (name) => name.length >= 2 && name.length <= 100;
const validEmail = (email) => email.length <= 150 && EMAIL.test(email);
// bcrypt ignore tout ce qui dépasse 72 octets
const validPassword = (p) =>
  typeof p === 'string' && p.length >= 8 && Buffer.byteLength(p) <= 72;

const badRequest = (res, message) => res.status(400).json({ message });
const emailTaken = (res) => badRequest(res, 'Cet email est déjà utilisé');

exports.register = async (req, res) => {
  const body = req.body || {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const { password } = body;

  if (!validName(name)) return badRequest(res, 'Nom : 2 à 100 caractères');
  if (!validEmail(email)) return badRequest(res, 'Email invalide');
  if (!validPassword(password)) return badRequest(res, 'Mot de passe : 8 à 72 caractères');

  const hash = await bcrypt.hash(password, 10);
  try {
    // Le rôle n'est jamais lu dans la requête : toujours "client"
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, hash]
    );
    res.status(201).json({ id: result.insertId, name, email, role: 'client' });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return emailTaken(res);
    throw e;
  }
};

exports.login = async (req, res) => {
  const body = req.body || {};
  const email = text(body.email).toLowerCase();
  const { password } = body;

  if (!email || typeof password !== 'string' || !password) {
    return badRequest(res, 'Email et mot de passe obligatoires');
  }

  const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '2h'
  });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
};

const findUser = async (id) => {
  const [rows] = await db.execute(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
};

exports.getProfile = async (req, res) => {
  const user = await findUser(req.user.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.json(user);
};

exports.updateProfile = async (req, res) => {
  const body = req.body || {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();

  if (!validName(name)) return badRequest(res, 'Nom : 2 à 100 caractères');
  if (!validEmail(email)) return badRequest(res, 'Email invalide');

  try {
    await db.execute('UPDATE users SET name = ?, email = ? WHERE id = ?', [
      name,
      email,
      req.user.id
    ]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return emailTaken(res);
    throw e;
  }
  const user = await findUser(req.user.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.json(user);
};

exports.listUsers = async (req, res) => {
  const [rows] = await db.execute('SELECT id, name, email, role, created_at FROM users');
  res.json(rows);
};