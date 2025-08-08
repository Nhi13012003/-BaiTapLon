const API_BASE_URL = 'http://localhost:5000/api';

// Helper function to get auth token
const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Helper function to make authenticated requests
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const api = {
  // Health check
  health: () => fetch(`${API_BASE_URL}/health`).then(res => res.json()),

  // Authentication
  login: (credentials) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  getCurrentUser: () => apiRequest('/auth/me'),

  // Books
  getBooks: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/books${queryString ? `?${queryString}` : ''}`);
  },

  getBook: (id) => apiRequest(`/books/${id}`),

  createBook: (bookData) =>
    apiRequest('/books', {
      method: 'POST',
      body: JSON.stringify(bookData),
    }),

  updateBook: (id, bookData) =>
    apiRequest(`/books/${id}`, {
      method: 'PUT',
      body: JSON.stringify(bookData),
    }),

  deleteBook: (id) =>
    apiRequest(`/books/${id}`, {
      method: 'DELETE',
    }),

  // Users
  getUsers: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/users${queryString ? `?${queryString}` : ''}`);
  },

  getUser: (id) => apiRequest(`/users/${id}`),

  updateUserStatus: (id, status) =>
    apiRequest(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Borrows
  getBorrows: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/borrows${queryString ? `?${queryString}` : ''}`);
  },

  getRecentBorrows: () => apiRequest('/borrows/recent'),

  borrowBook: (bookId) =>
    apiRequest('/borrows/borrow', {
      method: 'POST',
      body: JSON.stringify({ bookId }),
    }),

  returnBook: (borrowId, data = {}) =>
    apiRequest(`/borrows/return/${borrowId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  extendBorrow: (borrowId) =>
    apiRequest(`/borrows/extend/${borrowId}`, {
      method: 'POST',
    }),

  getOverdueBooks: () => apiRequest('/borrows/overdue'),

  // Statistics
  getDashboardStats: () => apiRequest('/stats/dashboard'),

  getCategoryStats: () => apiRequest('/stats/categories'),
};

// Auth helpers
export const auth = {
  login: async (credentials) => {
    const response = await api.login(credentials);
    if (response.success && response.token) {
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    return response;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getUser: () => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    }
    return null;
  },

  isAuthenticated: () => {
    return !!getAuthToken();
  },

  isAdmin: () => {
    const user = auth.getUser();
    return user && user.role === 'admin';
  },
};
