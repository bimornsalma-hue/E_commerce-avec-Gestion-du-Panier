// Le token est supposé enregistré dans localStorage par la page de connexion
const token = localStorage.getItem('token');
const liste = document.getElementById('liste');
const NEXT = {
  en_attente: ['payee', 'en_preparation'],
  payee: ['en_preparation'],
  en_preparation: ['expediee'],
  expediee: ['livree']
};
let admin = false;
try { admin = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'admin'; } catch (e) {}

// Empêche l'injection de HTML
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function message(texte) {
  const m = document.getElementById('message');
  m.textContent = texte;
  m.classList.remove('d-none');
}

async function api(url, method = 'GET', body) {
  const res = await fetch('/api/orders' + url, {
    method,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

function bouton(texte, style, action) {
  const b = document.createElement('button');
  b.className = `btn btn-sm btn-${style} me-2 mt-2`;
  b.textContent = texte;
  b.onclick = () => action().catch(e => message(e.message));
  return b;
}

async function charger() {
  const commandes = await api('');
  liste.innerHTML = commandes.length ? '' : '<p>Aucune commande.</p>';
  for (const c of commandes) {
    const carte = document.createElement('div');
    carte.className = 'card card-body mb-3';
    carte.innerHTML = `<h5>Commande n° ${c.id} <span class="badge bg-secondary">${esc(c.status)}</span></h5>
      <div>${new Date(c.created_at).toLocaleString('fr-FR')} · ${esc(c.total)} DH</div><div class="details"></div>`;
    const details = carte.querySelector('.details');

    carte.append(bouton('Détails', 'primary', async () => {
      const d = await api('/' + c.id);
      details.innerHTML = `<p class="mt-2 mb-1">Livraison : ${esc(d.shipping_address)}</p><ul>${d.items
        .map(i => `<li>${esc(i.product_name)} × ${i.quantity} (${esc(i.unit_price)} DH)</li>`).join('')}</ul>`;
    }));

    if (['en_attente', 'payee'].includes(c.status)) {
      carte.append(bouton('Annuler', 'outline-danger', async () => {
        if (!confirm('Annuler cette commande ?')) return;
        await api('/' + c.id, 'DELETE');
        await charger();
      }));
    }

    if (admin) {
      for (const status of NEXT[c.status] || []) {
        carte.append(bouton('Passer à ' + status, 'outline-success', async () => {
          await api(`/${c.id}/status`, 'PUT', { status });
          await charger();
        }));
      }
    }
    liste.append(carte);
  }
}

if (token) charger().catch(e => message(e.message));
else message('Connectez-vous pour voir vos commandes.');