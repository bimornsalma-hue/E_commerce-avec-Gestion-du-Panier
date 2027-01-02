(() => {
    const FREE_SHIPPING = 500;
    const esc = (t) => window.Layout?.escapeHtml?.(t) ?? String(t ?? '');
  
    const guestEl = document.getElementById('cartGuest');
    const emptyEl = document.getElementById('cartEmpty');
    const contentEl = document.getElementById('cartContent');
    const listEl = document.getElementById('cartItemsList');
  
    if (!window.Auth?.isLoggedIn?.()) {
      guestEl?.classList.remove('d-none');
      return;
    }
  
    async function chargerPanier() {
      try {
        const data = await api('/api/cart');
        const items = data.items || [];
        window.Layout?.refreshCartBadge?.();
  
        if (items.length === 0) {
          emptyEl.classList.remove('d-none');
          contentEl.classList.add('d-none');
          return;
        }
  
        emptyEl.classList.add('d-none');
        contentEl.classList.remove('d-none');
  
        listEl.innerHTML = items.map((item) => {
          const img = item.image_url ? `../${item.image_url}` : '../assets/products/clavier.jpg';
          const lineTotal = Number(item.price) * Number(item.quantity);
          return `
            <div class="d-flex gap-3 py-3 border-bottom align-items-center">
              <img src="${esc(img)}" alt="${esc(item.name)}" class="cart-thumb">
              <div class="flex-grow-1 min-w-0">
                <div class="d-flex justify-content-between align-items-start gap-2">
                  <h3 class="h6 fw-bold mb-1 text-truncate">${esc(item.name)}</h3>
                  <button type="button" class="btn btn-sm btn-link text-danger p-0" data-remove="${item.productId}" aria-label="Supprimer">
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
                <div class="small text-muted mb-2">${formatPrice(item.price)} / unité · Stock : ${item.stock}</div>
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div class="qty-control">
                    <button type="button" data-dec="${item.productId}" data-qty="${item.quantity}">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-inc="${item.productId}" data-qty="${item.quantity}" data-stock="${item.stock}">+</button>
                  </div>
                  <strong style="color: var(--brand-dark);">${formatPrice(lineTotal)}</strong>
                </div>
              </div>
            </div>
          `;
        }).join('');
  
        const total = Number(data.total || 0);
        const remaining = Math.max(0, FREE_SHIPPING - total);
        const progress = Math.min(100, Math.round((total / FREE_SHIPPING) * 100));
  
        document.getElementById('shippingBox').innerHTML = `
          <div class="d-flex justify-content-between small fw-semibold mb-2">
            ${remaining === 0
              ? '<span class="text-success"><i class="bi bi-check-circle-fill me-1"></i>Livraison gratuite débloquée !</span>'
              : `<span>Plus que <strong>${formatPrice(remaining)}</strong> pour la livraison gratuite</span>`}
            <span>${progress}%</span>
          </div>
          <div class="progress" style="height: 6px;">
            <div class="progress-bar" style="width:${progress}%; background: var(--brand);"></div>
          </div>
        `;
        document.getElementById('subtotalText').textContent = formatPrice(total);
        document.getElementById('shippingCostText').textContent = remaining === 0 ? 'Gratuite' : 'Offerte dès 500 DH';
        document.getElementById('totalText').textContent = formatPrice(total);
  
        listEl.querySelectorAll('[data-inc]').forEach((b) =>
          b.addEventListener('click', () => updateQty(Number(b.dataset.inc), Math.min(Number(b.dataset.stock), Number(b.dataset.qty) + 1)))
        );
        listEl.querySelectorAll('[data-dec]').forEach((b) =>
          b.addEventListener('click', () => {
            const next = Number(b.dataset.qty) - 1;
            if (next <= 0) removeItem(Number(b.dataset.dec));
            else updateQty(Number(b.dataset.dec), next);
          })
        );
        listEl.querySelectorAll('[data-remove]').forEach((b) =>
          b.addEventListener('click', () => removeItem(Number(b.dataset.remove)))
        );
      } catch (e) {
        if (e.status === 401) {
          contentEl.classList.add('d-none');
          guestEl.classList.remove('d-none');
        } else {
          afficher(e.message, 'danger');
        }
      }
    }
  
    async function updateQty(productId, quantity) {
      try {
        await api(`/api/cart/${productId}`, 'PUT', { quantity });
        chargerPanier();
      } catch (e) {
        afficher(e.message, 'danger');
      }
    }
  
    async function removeItem(productId) {
      try {
        await api(`/api/cart/${productId}`, 'DELETE');
        afficher('Article retiré du panier.', 'success');
        chargerPanier();
      } catch (e) {
        afficher(e.message, 'danger');
      }
    }
  
    chargerPanier();
  })();
  