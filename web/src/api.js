const TOKEN_KEY = 'codeshare.accessToken';
const API_PREFIX = '/api/v1';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function parseResponse(response) {
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const message = data.message || data.error || response.statusText || 'Ошибка запроса';
    throw new Error(message);
  }

  return data;
}

export async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_PREFIX}${path}`, {
    ...options,
    headers,
  });

  return parseResponse(response);
}

export const api = {
  register(payload) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  login(payload) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  me() {
    return request('/user/me');
  },
  findUserByEmail(email) {
    return request(`/user/email/${encodeURIComponent(email)}`);
  },
  updateEmail(newEmail) {
    return request('/user/email', {
      method: 'PATCH',
      body: JSON.stringify({ newEmail }),
    });
  },
  updatePassword(oldPassword, newPassword) {
    return request('/user/password', {
      method: 'PATCH',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  },
  deleteUser() {
    return request('/user', { method: 'DELETE' });
  },
  importRepository(url) {
    return request('/repositories', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  },
  repositories() {
    return request('/repositories');
  },
  repository(id) {
    return request(`/repositories/${id}`);
  },
  patches(repositoryId) {
    return request(`/repositories/${repositoryId}/patches`);
  },
  setToken,
  getToken,
};
