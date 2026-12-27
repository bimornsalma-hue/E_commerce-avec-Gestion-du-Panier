const $ = (id) => document.getElementById(id);

function showMessage(text, type = 'danger') {
  $('message').textContent = text;
  $('message').className = `alert alert-${type}`;
}

function goToLogin() {
  localStorage.removeItem('token');
  location.href = 'connexion.html';
}

async function api(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api/auth${path}`, {
    method,
    headers,
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.message), { status: res.status });
  return data;
}

// Ne fait rien si le formulaire n'est pas sur la page
function onSubmit(id, action) {
  $(id)?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await action(Object.fromEntries(new FormData(event.target)));
    } catch (e) {
      if (e.status === 401 && id === 'profileForm') return goToLogin();
      showMessage(e.message);
    }
  });
}

onSubmit('loginForm', async (values) => {
  const { token } = await api('/login', 'POST', values);
  localStorage.setItem('token', token);
  location.href = 'profil.html';
});

onSubmit('registerForm', async ({ confirm, ...values }) => {
  if (values.password !== confirm) {
    return showMessage('Les deux mots de passe sont différents.');
  }
  await api('/register', 'POST', values);
  location.href = 'connexion.html?inscrit=1';
});

function fillProfile(user) {
  $('name').value = user.name;
  $('email').value = user.email;
  $('role').textContent = user.role;
}

onSubmit('profileForm', async (values) => {
  fillProfile(await api('/profile', 'PUT', values));
  showMessage('Profil enregistré.', 'success');
});

if (new URLSearchParams(location.search).has('inscrit')) {
  showMessage('Compte créé. Vous pouvez vous connecter.', 'success');
}

if ($('profileForm')) {
  $('logout').addEventListener('click', goToLogin);
  if (!localStorage.getItem('token')) {
    goToLogin();
  } else {
    api('/profile')
      .then(fillProfile)
      .catch((e) => (e.status === 401 ? goToLogin() : showMessage(e.message)));
  }
}
