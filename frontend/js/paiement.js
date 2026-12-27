const bouton = document.getElementById('confirmer');

async function recapitulatif() {
  try {
    const { items, total } = await api('/api/cart');
    const recap = document.getElementById('recap');
    recap.replaceChildren();
    for (const i of items) {
      const li = document.createElement('li');
      li.className = 'list-group-item px-0';
      li.textContent = `${i.name} × ${i.quantity} : ${(i.price * i.quantity).toFixed(2)} DH`;
      recap.append(li);
    }
    document.getElementById('total').textContent = total;
    bouton.disabled = items.length === 0;
    if (!items.length) afficher('Votre panier est vide');
  } catch (e) { afficher(e.message); }
}

document.getElementById('formulaire').addEventListener('submit', async (event) => {
  event.preventDefault();
  bouton.disabled = true;
  try {
    const data = await api('/api/payment', 'POST', {
      address: document.getElementById('address').value,
      method: document.getElementById('method').value,
      simulateFailure: document.getElementById('echec').checked
    });
    afficher(`Commande n° ${data.orderId} confirmée : ${data.total} DH`, 'success');
  } catch (e) {
    afficher(e.message);
    bouton.disabled = false;
  }
});

recapitulatif();
