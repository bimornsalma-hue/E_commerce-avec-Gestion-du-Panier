document.getElementById('formulaire').addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = document.getElementById('message');
    const bouton = event.target.querySelector('button');
    bouton.disabled = true;
    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: document.getElementById('address').value,
          method: document.getElementById('method').value,
          simulateFailure: document.getElementById('echec').checked
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      message.textContent = `Commande n° ${data.orderId} confirmée : ${data.total} DH`;
    } catch (e) {
      message.textContent = e.message;
      bouton.disabled = false;
    }
  });