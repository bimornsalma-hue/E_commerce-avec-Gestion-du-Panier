const path = require('path');
require('dotenv').config();
const express = require('express');
const db = require('./config/database');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/api/health', async (req, res, next) => {
  try {
    await db.query('SELECT 1');
    res.json({ message: 'OK' });
  } catch (e) { next(e); }
});

// Chaque membre ajoutera ses routes ici avant le app.use('/api', ...) !!!!!
//SALMA
const auth = require('./middleware/authTemp'); // temporaire, avant le JWT
app.use('/api/cart', auth, require('./routes/cart'));
app.use('/api/payment', auth, require('./routes/payment'));

//MALAK
app.use('/api/auth', require('./routes/authRoutes'));

//IKRAM
app.use('/api/orders', require('./routes/orders'));

//ARWA
app.use('/api', (req, res) => res.status(404).json({ message: 'Route introuvable' }));

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Erreur serveur' : err.message });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Serveur sur http://localhost:${port}`));
