const getApiBaseUrl = () => {
  const raw = (import.meta.env.VITE_API_URL || 'http://localhost:5000').trim();
  const withoutTrailing = raw.replace(/\/+$/, '');
  return withoutTrailing.endsWith('/api')
    ? withoutTrailing
    : `${withoutTrailing}/api`;
};

const API_URL = getApiBaseUrl();

export const getDashboardStats = async () => {
  const response = await fetch(`${API_URL}/dashboard`);
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(
      data?.message || `Failed to load dashboard (${response.status})`
    );
  }

  return data;
};
