// Fonctions communes aux pages du panier et du paiement
async function api(url, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

function afficher(texte, type = 'danger') {
  const zone = document.getElementById('message');
  zone.textContent = texte;
  zone.classList.remove('d-none', 'alert-danger', 'alert-success');
  zone.classList.add(`alert-${type}`);
}
