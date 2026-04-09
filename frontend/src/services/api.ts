const API_BASE = "/api";

export const api = {
  async request(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Something went wrong");
    }

    return response.json();
  },

  auth: {
    login: (credentials: any) => api.request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
    signup: (data: any) => api.request("/auth/signup", { method: "POST", body: JSON.stringify(data) }),
  },

  reports: {
    getAll: () => api.request("/reports"),
    create: (formData: FormData) => {
      const token = localStorage.getItem("token");
      return fetch(`${API_BASE}/reports`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      }).then(res => res.json());
    },
    update: (id: string, data: any) => api.request(`/reports/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  },
};
