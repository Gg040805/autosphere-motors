import api from "./api";

const authService = {
  // POST /auth/register - create a new account
  register: async (userData) => {
    const { data } = await api.post("/auth/register", userData);
    return data;
  },

  // POST /auth/login - authenticate and receive a token
  login: async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("asm_token", data.token);
    localStorage.setItem("asm_user", JSON.stringify(data.user));
    return data.user;
  },

  // POST /auth/oauth/google - exchange a Google ID token for an app session
  loginWithGoogle: async (idToken) => {
    const { data } = await api.post("/auth/oauth/google", { idToken });
    localStorage.setItem("asm_token", data.token);
    localStorage.setItem("asm_user", JSON.stringify(data.user));
    return data.user;
  },

  // POST /auth/oauth/github - exchange a GitHub authorization code for an app session
  loginWithGithub: async (code, redirectUri) => {
    const { data } = await api.post("/auth/oauth/github", { code, redirectUri });
    localStorage.setItem("asm_token", data.token);
    localStorage.setItem("asm_user", JSON.stringify(data.user));
    return data.user;
  },

  // POST /auth/oauth/facebook - exchange a Facebook authorization code for an app session
  loginWithFacebook: async (code, redirectUri) => {
    const { data } = await api.post("/auth/oauth/facebook", { code, redirectUri });
    localStorage.setItem("asm_token", data.token);
    localStorage.setItem("asm_user", JSON.stringify(data.user));
    return data.user;
  },

  logout: () => {
    localStorage.removeItem("asm_token");
    localStorage.removeItem("asm_user");
  },

  getCurrentUser: () => {
    const raw = localStorage.getItem("asm_user");
    return raw ? JSON.parse(raw) : null;
  },

  isAuthenticated: () => !!localStorage.getItem("asm_token"),
};

export default authService;
