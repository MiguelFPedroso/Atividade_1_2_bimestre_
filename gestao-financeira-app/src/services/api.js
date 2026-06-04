const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao comunicar com a API.');
  }

  return data;
}

export const api = {
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  listCategories: () => request('/categories'),
  createCategory: (payload) =>
    request('/categories', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  listTransactions: ({ month, year }) =>
    request(`/transactions?month=${month}&year=${year}`),
  createTransaction: (payload) =>
    request('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateTransaction: (id, payload) =>
    request(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  deleteTransaction: (id) =>
    request(`/transactions/${id}`, {
      method: 'DELETE'
    })
};
