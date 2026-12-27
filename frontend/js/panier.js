const masquer = () => document.getElementById('message').classList.add('d-none');

async function action(url, method, body) {
  masquer();
  try { await api(url, method, body); }
  catch (e) { afficher(e.message); }
  charger();
}

async function charger() {
  try {
    const { items, total } = await api('/api/cart');
    const lignes = document.getElementById('lignes');
    lignes.replaceChildren();

    for (const i of items) {
      const tr = lignes.insertRow();
      tr.insertCell().textContent = i.name;
      tr.insertCell().textContent = i.price;

      const qte = document.createElement('input');
      Object.assign(qte, { type: 'number', min: 1, max: i.stock,
        value: i.quantity, className: 'form-control quantite' });
      qte.onchange = () => {
        const q = Number(qte.value);
        if (!Number.isInteger(q) || q < 1) {
          afficher('La quantité doit être un entier supérieur à 0');
          qte.value = i.quantity;
          return;
        }
        action(`/api/cart/${i.productId}`, 'PUT', { quantity: q });
      };
      tr.insertCell().append(qte);
      tr.insertCell().textContent = (i.price * i.quantity).toFixed(2);

      const btn = document.createElement('button');
      btn.textContent = 'Retirer';
      btn.className = 'btn btn-outline-danger btn-sm';
      btn.onclick = () => action(`/api/cart/${i.productId}`, 'DELETE');
      tr.insertCell().append(btn);
    }

    document.getElementById('total').textContent = total;
    document.getElementById('vide').classList.toggle('d-none', items.length > 0);
    document.getElementById('payer').classList.toggle('disabled', items.length === 0);
  } catch (e) { afficher(e.message); }
}

charger();
