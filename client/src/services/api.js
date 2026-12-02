const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    credentials: 'include', // Includes HTTP-only session cookies
    headers: {
      ...options.headers,
    },
    ...options,
  };

  // If body is an object and not FormData, stringify it
  if (options.body && !(options.body instanceof FormData) && typeof options.body === 'object') {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.error || (data.issues ? data.issues.map(i => i.message).join(', ') : `Request failed (${response.status})`);
      const error = new Error(errorMsg);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.status) throw err;
    throw new Error(err.message || 'Network error or backend unreachable.');
  }
}

export const api = {
  // Public
  getProfile: () => request('/public/profile'),
  getProjects: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/public/projects${query ? `?${query}` : ''}`);
  },
  getProjectBySlug: (slug) => request(`/public/projects/${encodeURIComponent(slug)}`),
  getSkills: () => request('/public/skills'),
  getExperience: () => request('/public/experience'),
  getEducation: () => request('/public/education'),
  getExtras: () => request('/public/extras'),
  submitContact: (payload) => request('/public/contact', { method: 'POST', body: payload }),
  getResumeDownloadUrl: () => `${BASE_URL}/public/resume`,

  // Auth
  getAuthStatus: () => request('/auth/status'),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  setup: (email, password) => request('/auth/setup', { method: 'POST', body: { email, password } }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', { method: 'PUT', body: { currentPassword, newPassword } }),

  // Admin
  getAdminOverview: () => request('/admin/overview'),
  getDraft: () => request('/admin/draft'),
  updateProfile: (profile) => request('/admin/profile', { method: 'PUT', body: profile }),
  createProject: (project) => request('/admin/projects', { method: 'POST', body: project }),
  updateProject: (id, project) => request(`/admin/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: project }),
  deleteProject: (id) => request(`/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  reorderProjects: (orderedIds) => request('/admin/projects/reorder', { method: 'PATCH', body: { orderedIds } }),
  updateSection: (section, items) => request(`/admin/content/${encodeURIComponent(section)}`, { method: 'PUT', body: { items } }),
  publishDraft: () => request('/admin/publish', { method: 'POST' }),
  discardDraft: () => request('/admin/discard', { method: 'POST' }),
  getMessages: () => request('/admin/messages'),
  markMessageRead: (id) => request(`/admin/messages/${encodeURIComponent(id)}/read`, { method: 'PATCH' }),
  deleteMessage: (id) => request(`/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // File Uploads
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/admin/upload/image', { method: 'POST', body: formData });
  },
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return request('/admin/upload/resume', { method: 'POST', body: formData });
  },
};

