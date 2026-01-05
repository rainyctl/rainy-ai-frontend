const isDev = process.env.NODE_ENV !== "production";
export const apiBaseUrl = isDev
  ? "http://localhost:8080"
  : "https://api.example.com";
export const loginUrl = `${apiBaseUrl}/login`;
export const logoutUrl = `${apiBaseUrl}/logout`;


