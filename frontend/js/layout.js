/* ==========================================================================
   Helper commun de navigation (Auth zone + Badge panier)
   Utilisable sur toutes les pages (racine `/` ou `/pages/`)
   ========================================================================== */

(() => {
  function escapeHtml(text = '') {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function renderNavbar() {
    const authZone = document.getElementById('authZone');
    const adminLink = document.getElementById('navAdminLink');
    const isLoggedIn = window.Auth?.isLoggedIn?.();
    const user = window.Auth?.getUser?.();
    const base = document.body.dataset.base || '';

    if (adminLink) {
      adminLink.classList.toggle('d-none', !(isLoggedIn && user?.role === 'admin'));
    }

    if (!authZone) return;
    if (isLoggedIn) {
      const displayName = user?.name || 'Mon compte';
      const initials = window.Auth.getInitials(displayName);
      authZone.innerHTML = `
        <a href="${base}profil.html" class="user-pill" title="Voir mon profil">
          <span class="user-avatar-sm">${initials}</span>
          <span class="d-none d-sm-inline">${escapeHtml(displayName)}</span>
        </a>
        <button type="button" class="btn btn-soft" id="navLogoutBtn" title="Se déconnecter">
          <i class="bi bi-box-arrow-right"></i>
          <span class="d-none d-md-inline ms-1">Déconnexion</span>
        </button>
      `;
      document.getElementById('navLogoutBtn')?.addEventListener('click', () => {
        window.Auth.logout(`${base}index.html`);
      });
    } else {
      authZone.innerHTML = `
        <a href="${base}connexion.html" class="btn btn-outline-main">
          <i class="bi bi-person me-1"></i>Se connecter
        </a>
        <a href="${base}inscription.html" class="btn btn-main">
          Créer un compte
        </a>
      `;
    }
  }

  async function refreshCartBadge() {
    const badge = document.getElementById('cartCount');
    if (!badge) return;
    if (!window.Auth?.isLoggedIn?.()) {
      badge.textContent = '0';
      return;
    }
    try {
      const res = await fetch('/api/cart', {
        headers: { Authorization: `Bearer ${window.Auth.getToken()}` }
      });
      if (!res.ok) {
        badge.textContent = '0';
        return;
      }
      const data = await res.json();
      const total = (data.items || []).reduce((sum, i) => sum + Number(i.quantity || 0), 0);
      badge.textContent = String(total);
    } catch {
      badge.textContent = '0';
    }
  }

  window.Layout = { renderNavbar, refreshCartBadge, escapeHtml };

  document.addEventListener('DOMContentLoaded', () => {
    renderNavbar();
    refreshCartBadge();
  });
})();
