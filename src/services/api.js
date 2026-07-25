const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('stemx_token');
}

function setToken(token) {
  localStorage.setItem('stemx_token', token);
}

function clearToken() {
  localStorage.removeItem('stemx_token');
}

function setUser(user) {
  localStorage.setItem('stemx_user', JSON.stringify(user));
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('stemx_user'));
  } catch {
    return null;
  }
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

export const api = {
  auth: {
    login: async (email, password) => {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      return data;
    },
    register: async (name, email, password, role) => {
      const data = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
      });
      setToken(data.token);
      setUser(data.user);
      return data;
    },
    me: () => request('/auth/me'),
    users: () => request('/auth/users'),
    logout: () => {
      clearToken();
      localStorage.removeItem('stemx_user');
    },
    isLoggedIn: () => !!getToken(),
  },

  leads: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/leads${qs ? `?${qs}` : ''}`);
    },
    get: (id) => request(`/leads/${id}`),
    create: (data) => request('/leads', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/leads/${id}`, { method: 'DELETE' }),
    stats: () => request('/leads/stats'),
    export: async () => {
      const token = getToken();
      const res = await fetch(`${API_BASE}/leads/export`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `stemx-leads-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },

    addNote: (leadId, text) => request(`/leads/${leadId}/notes`, {
      method: 'POST', body: JSON.stringify({ text })
    }),
    deleteNote: (leadId, noteId) => request(`/leads/${leadId}/notes/${noteId}`, { method: 'DELETE' }),

    addCourse: (leadId, data) => request(`/leads/${leadId}/courses`, {
      method: 'POST', body: JSON.stringify(data)
    }),
    deleteCourse: (leadId, courseId) => request(`/leads/${leadId}/courses/${courseId}`, { method: 'DELETE' }),

    addFollowUp: (leadId, data) => request(`/leads/${leadId}/follow-ups`, {
      method: 'POST', body: JSON.stringify(data)
    }),
    updateFollowUp: (leadId, followUpId, data) => request(`/leads/${leadId}/follow-ups/${followUpId}`, {
      method: 'PUT', body: JSON.stringify(data)
    }),
    deleteFollowUp: (leadId, followUpId) => request(`/leads/${leadId}/follow-ups/${followUpId}`, { method: 'DELETE' }),
  },

  courses: {
    list: () => request('/courses'),
    get: (id) => request(`/courses/${id}`),
    create: (data) => request('/courses', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/courses/${id}`, { method: 'DELETE' }),
  },
};

export { getToken, getUser, clearToken };
