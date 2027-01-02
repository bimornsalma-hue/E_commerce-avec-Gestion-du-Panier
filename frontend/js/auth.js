/* ==========================================================================
   MODULE AUTHENTIFICATION & GESTION DES UTILISATEURS (Malak)
   Connecté à l'API Express/MySQL : /api/auth
   ========================================================================== */

const getEl = (id) => document.getElementById(id);

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function safeRedirect(target, fallback = 'index.html') {
  const allowed = ['index.html', 'profil.html', 'commandes.html', 'admin-produits.html', 'pages/panier.html'];
  return allowed.includes(target) ? target : fallback;
}

function getQueryParams() {
  return new URLSearchParams(window.location.search);
}

function showMessage(text, type = 'danger') {
  const box = getEl('message');
  if (!box) return;
  box.textContent = text;
  box.className = `alert alert-${type}`;
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function saveSession(token, user) {
  if (token) localStorage.setItem('token', token);
  if (user) localStorage.setItem('user', JSON.stringify(user));
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function goToLogin(redirectTarget) {
  clearSession();
  const url = redirectTarget
    ? `connexion.html?redirect=${encodeURIComponent(safeRedirect(redirectTarget))}`
    : 'connexion.html';
  window.location.href = url;
}

async function apiAuth(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api/auth${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error(
      'Impossible de joindre le serveur API. Vérifiez que le backend Node.js et MySQL sont démarrés.'
    );
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw Object.assign(new Error(data.message || 'Une erreur est survenue.'), {
      status: res.status
    });
  }
  return data;
}

function setButtonLoading(form, isLoading, loadingText) {
  const btn = form?.querySelector('button[type="submit"], button:not([type])');
  if (!btn) return;
  if (isLoading) {
    btn.dataset.originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${loadingText}`;
  } else if (btn.dataset.originalHtml) {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalHtml;
  }
}

function onSubmit(id, loadingText, action) {
  const form = getEl(id);
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setButtonLoading(form, true, loadingText);
    try {
      await action(Object.fromEntries(new FormData(form)));
    } catch (e) {
      if (e.status === 401 && id === 'profileForm') return goToLogin('profil.html');
      showMessage(e.message, 'danger');
    } finally {
      setButtonLoading(form, false);
    }
  });
}

// Exposé globalement pour la boutique (index.html / shop.js)
window.Auth = {
  getToken: () => localStorage.getItem('token'),
  getUser: getStoredUser,
  isLoggedIn: () => Boolean(localStorage.getItem('token')),
  getInitials,
  logout: (redirectTo = 'index.html') => {
    clearSession();
    window.location.href = safeRedirect(redirectTo);
  }
};

// Bascule afficher / masquer mot de passe
document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = getEl(btn.dataset.togglePassword);
    const icon = btn.querySelector('i');
    if (!input) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.setAttribute('aria-label', isPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    if (icon) {
      icon.className = isPassword ? 'bi bi-eye-slash' : 'bi bi-eye';
    }
  });
});

// Conserver les paramètres ?redirect= et ?reason= entre Connexion et Inscription
const params = getQueryParams();
const redirectParam = params.get('redirect');
const reasonParam = params.get('reason');

const authSwitchLinks = document.querySelectorAll('[data-preserve-query]');
if (redirectParam || reasonParam) {
  const nextQuery = new URLSearchParams();
  if (redirectParam) nextQuery.set('redirect', safeRedirect(redirectParam));
  if (reasonParam) nextQuery.set('reason', reasonParam);
  authSwitchLinks.forEach((link) => {
    link.href = `${link.getAttribute('href').split('?')[0]}?${nextQuery.toString()}`;
  });
}

// Bannière contextuelle quand l'utilisateur vient du panier
const contextBanner = getEl('authContextBanner');
if (contextBanner && reasonParam === 'cart') {
  contextBanner.classList.remove('d-none');
}

// Messages venant d'une redirection
if (params.has('inscrit')) {
  showMessage('Compte créé avec succès ! Vous pouvez maintenant vous connecter.', 'success');
}

// Formulaire de connexion (POST /api/auth/login)
onSubmit('loginForm', 'Connexion...', async (values) => {
  const { token, user } = await apiAuth('/login', 'POST', values);
  saveSession(token, user);

  const destination = redirectParam ? safeRedirect(redirectParam) : 'index.html';

  window.location.href = destination;
});

// Formulaire d'inscription (POST /api/auth/register)
onSubmit('registerForm', 'Création...', async ({ confirm, ...values }) => {
  if (values.password !== confirm) {
    return showMessage('Les deux mots de passe sont différents.', 'danger');
  }
  await apiAuth('/register', 'POST', values);

  const nextQuery = new URLSearchParams({ inscrit: '1' });
  if (redirectParam) nextQuery.set('redirect', safeRedirect(redirectParam));
  if (reasonParam) nextQuery.set('reason', reasonParam);
  window.location.href = `connexion.html?${nextQuery.toString()}`;
});

// Page profil (GET / PUT /api/auth/profile)
function fillProfile(user) {
  if (!user) return;
  saveSession(localStorage.getItem('token'), user);

  const nameInput = getEl('name');
  const emailInput = getEl('email');
  if (nameInput) nameInput.value = user.name || '';
  if (emailInput) emailInput.value = user.email || '';

  const roleEl = getEl('role');
  if (roleEl) {
    roleEl.textContent = user.role === 'admin' ? 'Administrateur' : 'Client';
    roleEl.className = `badge ${user.role === 'admin' ? 'text-bg-warning' : 'text-bg-light border text-dark'}`;
  }

  const displayName = getEl('profileDisplayName');
  const displayEmail = getEl('profileDisplayEmail');
  const avatar = getEl('profileAvatar');
  if (displayName) displayName.textContent = user.name || 'Utilisateur';
  if (displayEmail) displayEmail.textContent = user.email || '';
  if (avatar) avatar.textContent = getInitials(user.name);
}

onSubmit('profileForm', 'Enregistrement...', async (values) => {
  const updated = await apiAuth('/profile', 'PUT', values);
  fillProfile(updated);
  showMessage('Profil mis à jour avec succès.', 'success');
});

if (getEl('profileForm')) {
  getEl('logout')?.addEventListener('click', () => goToLogin());
  if (!localStorage.getItem('token')) {
    goToLogin('profil.html');
  } else {
    apiAuth('/profile')
      .then(fillProfile)
      .catch((e) => (e.status === 401 ? goToLogin('profil.html') : showMessage(e.message, 'danger')));
  }
}

// Indicateur de robustesse du mot de passe (inscription)
const passwordInput = getEl('password');
const strengthHint = getEl('passwordStrength');
if (passwordInput && strengthHint && getEl('registerForm')) {
  passwordInput.addEventListener('input', () => {
    const val = passwordInput.value;
    if (!val) {
      strengthHint.textContent = '';
      return;
    }
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
    if (/\d/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const labels = [
      { text: 'Mot de passe trop court (8 caractères min.)', cls: 'text-danger' },
      { text: 'Sécurité : faible', cls: 'text-danger' },
      { text: 'Sécurité : moyenne', cls: 'text-warning' },
      { text: 'Sécurité : bonne', cls: 'text-success' },
      { text: 'Sécurité : excellente', cls: 'text-success' }
    ];
    const info = val.length < 8 ? labels[0] : labels[Math.min(score, 4)];
    strengthHint.textContent = info.text;
    strengthHint.className = `form-text fw-medium ${info.cls}`;
  });
}
