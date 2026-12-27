const message = document.getElementById('message');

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

async function action(url, method, body) {
  message.textContent = '';
  try { await api(url, method, body); }
  catch (e) { message.textContent = e.message; }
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
        value: i.quantity, className: 'form-control' });
      qte.onchange = () =>
        action(`/api/cart/${i.productId}`, 'PUT', { quantity: Number(qte.value) });
      tr.insertCell().append(qte);

      const btn = document.createElement('button');
      btn.textContent = 'Retirer';
      btn.className = 'btn btn-outline-danger';
      btn.onclick = () => action(`/api/cart/${i.productId}`, 'DELETE');
      tr.insertCell().append(btn);
    }
    document.getElementById('total').textContent = total;
  } catch (e) { message.textContent = e.message; }
}

charger();