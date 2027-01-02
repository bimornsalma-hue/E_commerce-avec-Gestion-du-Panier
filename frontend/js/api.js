// Fonctions communes aux pages du panier et du paiement (Salma)
async function api(url, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = window.Auth?.getToken?.() || localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  if (res.status === 401) {
    throw Object.assign(new Error('Veuillez vous connecter pour accéder à votre panier.'), { status: 401 });
  }

  let data = {};
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) throw Object.assign(new Error(data.message || 'Erreur serveur'), { status: res.status });
  return data;
}

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} DH`;
}

function afficher(texte, type = 'danger') {
  const zone = document.getElementById('message');
  if (!zone) return;
  zone.textContent = texte;
  zone.className = `alert alert-${type}`;
}
