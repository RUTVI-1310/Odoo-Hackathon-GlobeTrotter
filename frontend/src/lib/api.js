const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('globetrotter_token');
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!response.ok) {
    let message = 'Request failed';
    try { message = (await response.json()).detail || message; } catch { /* non-JSON error */ }
    if (response.status === 401) localStorage.removeItem('globetrotter_token');
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  register: (data) => apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  dashboard: () => apiFetch('/api/dashboard'),
  trips: (status) => apiFetch(`/api/trips${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  createTrip: (data) => apiFetch('/api/trips', { method: 'POST', body: JSON.stringify(data) }),
  itinerary: (id) => apiFetch(`/api/trips/${id}/itinerary`),
  sections: (tripId) => apiFetch(`/api/trips/${tripId}/sections`),
  createSection: (tripId, data) => apiFetch(`/api/trips/${tripId}/sections`, { method: 'POST', body: JSON.stringify(data) }),
  createActivity: (sectionId, data) => apiFetch(`/api/sections/${sectionId}/activities`, { method: 'POST', body: JSON.stringify(data) }),
  cities: (query = '') => apiFetch(`/api/cities${query ? `?q=${encodeURIComponent(query)}` : ''}`),
  discovery: (cityId) => apiFetch(`/api/discovery/places/${cityId}/activities`),
  profile: () => apiFetch('/api/users/me'),
  community: () => apiFetch('/api/community/posts'),
};
