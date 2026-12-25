// Vite runs the page on your laptop (npm run dev) and packs it for Vercel (npm run build).
// On Vercel, every file in api/ becomes a backend route by itself.
// On your laptop, the small plugin below does the same job, so one command runs both page and backend.
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import login from "./api/login.js";
import logout from "./api/logout.js";
import me from "./api/me.js";
import revragSession from "./api/revrag-session.js";

const routes = {
  "/api/login": login,
  "/api/logout": logout,
  "/api/me": me,
  "/api/revrag-session": revragSession,
};

const laptopBackend = {
  name: "laptop-backend",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const route = routes[req.url.split("?")[0]];
      if (!route) return next();
      Promise.resolve(route(req, res)).catch(next);
    });
  },
};

export default defineConfig(({ mode }) => {
  // Give the backend its secrets from .env. Only names that start with VITE_ ever reach the page.
  const env = loadEnv(mode, process.cwd(), "");
  for (const name of ["REVRAG_SERVER_KEY", "REVRAG_EMBED_URL", "SESSION_SECRET"]) {
    if (env[name]) process.env[name] = env[name];
  }
  return { plugins: [react(), laptopBackend] };
});
