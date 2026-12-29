const getApiBaseUrl = () => {
  const raw = (import.meta.env.VITE_API_URL || 'http://localhost:5000').trim();
  const withoutTrailing = raw.replace(/\/+$/, '');
  return withoutTrailing.endsWith('/api')
    ? withoutTrailing
    : `${withoutTrailing}/api`;
};

const API_URL = getApiBaseUrl();

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
};

export const createItem = async (itemData) => {
  const response = await fetch(`${API_URL}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData),
  });
  return parseResponse(response);
};

export const getItems = async ({ search = '', reportType = '', category = '' } = {}) => {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (reportType && reportType !== 'All') params.set('reportType', reportType);
  if (category && category !== 'All') params.set('category', category);

  const query = params.toString();
  const response = await fetch(`${API_URL}/items${query ? `?${query}` : ''}`);
  return parseResponse(response);
};

export const getItemById = async (id) => {
  const response = await fetch(`${API_URL}/items/${encodeURIComponent(id)}`);
  return parseResponse(response);
};

export const updateItem = async (id, updates) => {
  const response = await fetch(`${API_URL}/items/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return parseResponse(response);
};

export const deleteItem = async (id) => {
  const response = await fetch(`${API_URL}/items/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return parseResponse(response);
};
