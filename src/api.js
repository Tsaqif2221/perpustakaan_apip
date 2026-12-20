const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

// Access token hanya di memori (hilang saat reload; dipulihkan lewat /auth/refresh).
// Refresh token ada di cookie httpOnly yang diatur NestJS, tidak terbaca JavaScript.
let accessToken = null;
let onAuthFailure = () => {};
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token;
};
export const setAuthFailureHandler = (fn) => {
  onAuthFailure = fn;
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function rawRequest(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      credentials: 'include', // kirim cookie refresh token (CORS credentials)
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Pastikan backend berjalan.', 0);
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const pesan = Array.isArray(data?.message)
      ? data.message.join('\n')
      : data?.message;
    throw new ApiError(pesan || `Terjadi kesalahan (${res.status})`, res.status);
  }
  return data;
}

/** Minta access token baru; request paralel berbagi satu proses refresh. */
export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = rawRequest('/auth/refresh', { method: 'POST' })
      .then((data) => {
        accessToken = data.access_token;
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Setara axios response interceptor: 401 -> refresh -> ulangi request satu kali.
async function request(path, options = {}) {
  try {
    return await rawRequest(path, options);
  } catch (err) {
    const isAuthRoute = path.startsWith('/auth/login') || path.startsWith('/auth/refresh');
    if (err.status !== 401 || isAuthRoute || options._retry) throw err;
    try {
      await refreshAccessToken();
    } catch (refreshErr) {
      accessToken = null;
      onAuthFailure(); // refresh gagal -> redirect ke /login
      throw refreshErr;
    }
    return rawRequest(path, { ...options, _retry: true });
  }
}

export const authApi = {
  login: async (email, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    accessToken = data.access_token;
    return data.user;
  },
  // Dipanggil saat aplikasi dimuat untuk memulihkan sesi dari cookie.
  restoreSession: async () => {
    await refreshAccessToken();
    return request('/auth/me');
  },
  logout: async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } finally {
      accessToken = null;
    }
  },
  register: (data) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  users: () => request('/auth/users'),
};

export const bukuApi = {
  getAll: (search = '') =>
    request(search ? `/buku?search=${encodeURIComponent(search)}` : '/buku'),
  getOne: (id) => request(`/buku/${id}`),
  getStats: () => request('/buku/stats'),
  create: (data) =>
    request('/buku', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) =>
    request(`/buku/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => request(`/buku/${id}`, { method: 'DELETE' }),
  // Autentikasi memakai JWT (tidak ada lagi API key di bundle FE)
  parseWithAi: (text) =>
    request('/ai/parse-buku', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
};
