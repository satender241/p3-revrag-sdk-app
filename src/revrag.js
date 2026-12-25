// Everything about the RevRag agent lives in this one file.
import { EmbedSDK, getWidgetDecision, subscribeWidgetDecision } from "@revrag-ai/embed-react";
import "@revrag-ai/embed-react/style.css";
import { version } from "../package.json";

const AGENT_ID = import.meta.env.VITE_REVRAG_AGENT_ID; // public id (agt_pub_...), safe to ship
const BASE_URL = import.meta.env.VITE_REVRAG_BASE_URL; // only for a staging address

// Ask OUR backend for a token. The secret key never comes to the browser.
async function getSessionToken() {
  const reply = await fetch("/api/revrag-session", { method: "POST", credentials: "include" });
  if (reply.status === 401) return null; // nobody is signed in
  if (!reply.ok) throw new Error(`revrag-session: ${reply.status}`); // a real error: the SDK keeps its current token
  return (await reply.json()).session_token;
}

export const agentIsSetUp = Boolean(AGENT_ID);

// Step 1: start the SDK once, when the app opens.
export function startAgent() {
  if (!agentIsSetUp) {
    console.warn("[Revrag] VITE_REVRAG_AGENT_ID is not set, so the agent is off.");
    return;
  }
  EmbedSDK.initialize("", {
    agentId: AGENT_ID,
    appVersion: version,
    getSessionToken,
    ...(BASE_URL ? { baseUrl: BASE_URL } : {}),
  }).catch((error) => console.error("[Revrag] init failed:", error));
}

// Step 2: tell the SDK who logged in (or null at logout, which also ends any call).
export async function setAgentUser(userId) {
  if (agentIsSetUp) await EmbedSDK.setUser(userId);
}

// Step 3: which screens show the agent is decided on the RevRag dashboard (Journeys > Widget visibility).
// These two let the page read that decision, so we can print it at the bottom of every screen.
export const readDecision = () => (agentIsSetUp ? getWidgetDecision() : null);
export const onDecisionChange = (callback) => (agentIsSetUp ? subscribeWidgetDecision(callback) : () => {});
