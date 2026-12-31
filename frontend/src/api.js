const BASE_URL = "http://127.0.0.1:5000/api";

// Get JWT token from localStorage
const getToken = () => {
  return localStorage.getItem("sc_token");
};

// Reusable API request function
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");

    error.status = response.status;
    throw error;
  }

  return data;
};

// ===============================
// AUTHENTICATION APIs
// ===============================

// Register user
export const registerUser = async (userData) => {
  return await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// Login user
export const loginUser = async (email, password) => {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
    }),
  });

  localStorage.setItem("sc_token", data.token);

  return data;
};

// Get currently logged-in user
export const getCurrentUser = async () => {
  return await apiRequest("/users/me");
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("sc_token");
};

// ===============================
// USER PROFILE APIs
// ===============================

export const updateUser = async (userData) => {
  return await apiRequest("/users/me", {
    method: "PATCH",
    body: JSON.stringify(userData),
  });
};

// ===============================
// TRUSTED CONTACT APIs
// ===============================

// Get all contacts
export const getContacts = async () => {
  return await apiRequest("/trusted-contacts");
};

// Add contact
export const addContact = async (contactData) => {
  return await apiRequest("/trusted-contacts", {
    method: "POST",
    body: JSON.stringify(contactData),
  });
};

// Update contact
export const updateContact = async (id, contactData) => {
  return await apiRequest(`/trusted-contacts/${id}`, {
    method: "PATCH",
    body: JSON.stringify(contactData),
  });
};

// Delete contact
export const deleteContact = async (id) => {
  return await apiRequest(`/trusted-contacts/${id}`, {
    method: "DELETE",
  });
};

// ===============================
// SOS APIs
// ===============================

// Create SOS alert
export const createSOS = async (location) => {
  return await apiRequest("/sos", {
    method: "POST",
    body: JSON.stringify({
      latitude: location.lat,
      longitude: location.lng,
    }),
  });
};

// Get SOS history
export const getSOSHistory = async () => {
  return await apiRequest("/sos");
};

// Resolve SOS alert
export const resolveSOS = async (id) => {
  return await apiRequest(`/sos/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      status: "Completed",
    }),
  });
};

// Notify trusted contacts
export const notifyContacts = async (id) => {
  return await apiRequest(`/sos/${id}/notify`, {
    method: "POST",
  });
};
