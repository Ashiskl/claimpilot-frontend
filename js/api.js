/* Claim Pilot – API client + session handling for the auth-service backend.
 *
 * Change API_BASE (or set window.CLAIMPILOT_API_BASE before this script loads)
 * if the backend runs somewhere other than localhost:8081.
 */
(function () {
  const API_BASE = (window.CLAIMPILOT_API_BASE || 'http://localhost:8081') + '/api/auth';
  const TOKEN_KEY = 'claimpilot_token';
  const USER_KEY = 'claimpilot_user';

  function stores() { return [localStorage, sessionStorage]; }

  function read(key) {
    for (const s of stores()) {
      try { const v = s.getItem(key); if (v) return v; } catch (e) { /* storage blocked */ }
    }
    return null;
  }

  function clear() {
    stores().forEach(function (s) {
      try { s.removeItem(TOKEN_KEY); s.removeItem(USER_KEY); } catch (e) { /* ignore */ }
    });
  }

  function tokenExpired(token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.exp ? payload.exp * 1000 <= Date.now() : false;
    } catch (e) {
      return true;
    }
  }

  async function post(path, body) {
    let response;
    try {
      response = await fetch(API_BASE + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } catch (networkError) {
      throw new Error('Cannot reach the server. Make sure the auth service is running on ' + API_BASE.replace('/api/auth', '') + '.');
    }

    let data = null;
    try { data = await response.json(); } catch (e) { /* empty or non-JSON body */ }

    if (!response.ok) {
      const error = new Error((data && data.message) || 'Something went wrong (' + response.status + ')');
      error.status = response.status;
      throw error;
    }
    return data;
  }

  const Auth = {
    token: function () {
      const token = read(TOKEN_KEY);
      return token && !tokenExpired(token) ? token : null;
    },

    user: function () {
      try { return JSON.parse(read(USER_KEY) || 'null'); } catch (e) { return null; }
    },

    isLoggedIn: function () { return !!Auth.token(); },

    /** Save the AuthResponse. persist=true -> survives browser restart; false -> this tab only. */
    saveSession: function (auth, persist) {
      clear();
      const store = persist === false ? sessionStorage : localStorage;
      store.setItem(TOKEN_KEY, auth.token);
      store.setItem(USER_KEY, JSON.stringify({
        userId: auth.userId, fullName: auth.fullName, email: auth.email, roles: auth.roles
      }));
    },

    login: function (email, password, persist) {
      return post('/login', { email: email, password: password }).then(function (auth) {
        Auth.saveSession(auth, persist);
        return auth;
      });
    },

    register: function (fullName, email, password, phoneNumber) {
      return post('/register', {
        fullName: fullName, email: email, password: password, phoneNumber: phoneNumber
      }).then(function (auth) {
        Auth.saveSession(auth, true);
        return auth;
      });
    },

    forgotPassword: function (email) { return post('/forgot-password', { email: email }); },

    resetPassword: function (email, otp, newPassword) {
      return post('/reset-password', { email: email, otp: otp, newPassword: newPassword });
    },

    logout: function () {
      clear();
      location.href = 'login.html';
    },

    /** For protected pages: bounce to login when there is no valid token. */
    requireLogin: function () {
      if (!Auth.isLoggedIn()) {
        clear();
        location.replace('login.html');
        return false;
      }
      return true;
    },

    /** Show the signed-in user's real name/email in the dashboard UI (needs data.js loaded first). */
    applyToUI: function () {
      const user = Auth.user();
      if (!user || !window.DB || !DB.user) return;
      const parts = String(user.fullName || '').trim().split(/\s+/);
      DB.user.firstName = parts[0] || DB.user.firstName;
      DB.user.lastName = parts.slice(1).join(' ');
      DB.user.email = user.email;
    },

    /** Authorization header for calls to other ClaimPilot services. */
    authHeader: function () {
      const token = Auth.token();
      return token ? { Authorization: 'Bearer ' + token } : {};
    }
  };

  window.Auth = Auth;

  // Capture phase: the shell's dropdown menus call stopPropagation(), which would hide the click from a bubbling listener.
  document.addEventListener('click', function (event) {
    const link = event.target.closest && event.target.closest('[data-logout]');
    if (link) {
      event.preventDefault();
      Auth.logout();
    }
  }, true);
})();
