(() => {
    const esc = (t) => window.Layout?.escapeHtml?.(t) ?? String(t ?? '');
  
    if (!window.Auth?.isLoggedIn?.()) {
      window.location.href = '../connexion.html?reason=cart&redirect=index.html';
      return;
    }
  
    async function chargerResume() {
      try {
        const data = await api('/api/cart');
        const items = data.items || [];
        if (!items.length) {
          afficher('Votre panier est vide. Ajoutez un produit avant de payer.', 'warning');
          document.getElementById('payBtn').disabled = true;
          return;
        }
        document.getElementById('summaryItems').innerHTML = items.map((i) => `
          <div class="d-flex justify-content-between align-items-center small">
            <span>${esc(i.name)} × ${i.quantity}</span>
            <strong>${formatPrice(Number(i.price) * Number(i.quantity))}</strong>
          </div>
        `).join('');
        document.getElementById('summaryTotal').textContent = formatPrice(data.total);
      } catch (e) {
        afficher(e.message, 'danger');
      }
    }
  
    document.getElementById('paymentForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('payBtn');
      const address = document.getElementById('address').value.trim();
      const method = document.querySelector('input[name="method"]:checked')?.value;
      const simulateFailure = document.getElementById('simulateFailure').checked;
  
      btn.disabled = true;
      try {
        const res = await api('/api/payment', 'POST', { address, method, simulateFailure });
        document.getElementById('paymentLayout').classList.add('d-none');
        document.getElementById('message').classList.add('d-none');
        document.getElementById('orderSuccess').classList.remove('d-none');
        document.getElementById('successOrderId').textContent = `#${res.orderId}`;
        document.getElementById('successOrderTotal').textContent = formatPrice(res.total);
        window.Layout?.refreshCartBadge?.();
      } catch (err) {
        afficher(err.message, 'danger');
        btn.disabled = false;
      }
    });
  
    chargerResume();
  })();
  