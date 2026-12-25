# P3 · A dummy loan app with the RevRag voice agent inside

"Sahayak Finance" is a made-up lender. It is a small React app with a RevRag voice agent inside it.
A customer signs in, looks at a loan plan and applies. On the screens I chose, a round voice button appears,
and the customer can tap it and talk to the agent without leaving the app.

**Live site:** https://p3-revrag-sdk-app.vercel.app

Built for the RevRag FDE training. It reuses the page from [P1](https://github.com/satender241/p1-call-log) as the Call log screen.
SDK used: [`@revrag-ai/embed-react`](https://docs.revrag.ai/embed/integration/react) 3.0.1.

## How it works

```
Browser (React app)                My backend (api/)                 RevRag
1. customer signs in     ──▶  sets a signed login cookie
2. SDK asks for a token  ──▶  reads the cookie: "this is Asha"
                              sends the SECRET server key    ──▶  checks the key
3. SDK gets the token    ◀──  passes the token on            ◀──  gives a short-lived token
4. customer taps the button and talks to the agent           ◀─▶  voice call
```

The secret server key (`rvsk_…`) stays on the backend. The browser only gets the public agent id
(`agt_pub_…`) and a token that expires soon. If someone opens the page's code, there is no secret to steal.

## Where the agent shows

| Screen | URL | Agent | Why |
|---|---|---|---|
| Login | `/login` | Blocked | A voice agent should never see a login screen |
| Home | `/home` | **Shown** | Customers ask what the loan is |
| Loan plan | `/loan` | **Shown** | Customers need help to understand the monthly payment |
| Apply | `/apply` | **Shown** | Customers get stuck on forms. The PAN box is masked (`data-revrag-mask`) |
| Payment | `/payment` | Blocked | Payment screens stay private |
| Call log | `/calls` | Hidden | It is for staff, not customers |

These rules are set on the RevRag dashboard (**Journeys → Widget visibility**), not in the code. The SDK names
each screen by its URL. The small line at the bottom of every screen says whether the agent is shown there, and why.

A call ends when the customer moves to a screen where the agent is hidden. That is why Home, Loan plan and Apply all show it.

## The agent has one node per screen

The agent is a RevRag **embedded multi-agent**. It is not one long prompt. The rules that never change are in a master
prompt, and each screen has its own small prompt (a node). The SDK tells RevRag which screen is open, and that picks the node.

```
              Master (voice, facts, safety rules) applies to every node
                    |                 |                 |
                Home node      Loan plan node      Apply node
                 /home             /loan             /apply
```

Why not one prompt? Each node stays short, the agent always talks about the screen the customer can see, and one screen
can be changed without breaking the others. The prompts are in [`agent/`](agent).

Settings used on the **Advanced** tab: AI model GPT-5.6 Luna (Bedrock), voice Murf Falcon 2.1 "Anisha", speech-to-text
Deepgram Nova-3 in Hindi. The agent answers in English, or in Hindi if the customer speaks Hindi.

## Files

| File | What it does |
|---|---|
| `src/revrag.js` | Everything about the agent: starts the SDK, asks for the token, tells it who signed in |
| `api/revrag-session.js` | The backend route that swaps the secret key for a short-lived token |
| `api/login.js`, `api/logout.js`, `api/me.js` | Demo sign-in with three made-up customers |
| `lib/session.js` | The signed login cookie |
| `src/pages/` | One file per screen |
| `agent/` | The agent's prompts: the master and one file per screen |
| `scripts/add-server-key.sh` | Saves the server key from the clipboard into `.env` and Vercel without showing it |
| `test/backend.test.js` | Checks the backend with a fake RevRag server, so no real key is needed |

## Run it on your laptop

You need Node.js 22 or newer.

1. Install the packages:
   ```bash
   npm install
   ```
2. Copy the settings file:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in the values from the agent's **Deployment** tab on the RevRag dashboard:
   - `VITE_REVRAG_AGENT_ID`: the public agent id (`agt_pub_…`)
   - `REVRAG_SERVER_KEY`: the server key (`rvsk_…`)
   - `VITE_REVRAG_BASE_URL` and `REVRAG_EMBED_URL`: only for a separate staging address (the same one in both)
4. Start the app (this runs the page and the backend together):
   ```bash
   npm run dev
   ```
5. Open the address it prints and sign in as any demo customer. Open every screen once, so they all appear on the dashboard.
6. On the dashboard, set **Journeys → Widget visibility** as in the table above, then reload the page.
7. Tap the voice button on Home, allow the microphone and talk.

Without a key the app still runs. The line at the bottom says "Agent: off".

## Check it

```bash
npm test
```

| If you see | It means |
|---|---|
| `revrag-session: 503` | `REVRAG_SERVER_KEY` is empty in `.env` |
| `revrag-session: 502` | RevRag refused the key, or could not be reached. The terminal shows the status |
| "this screen has no rule on the dashboard yet" | Set Widget visibility for this screen, then reload |
| The call does not start | Allow the microphone, and use `localhost` or HTTPS |
| The call connects but the agent stays silent | Check **Advanced**: the main language must be the language of the nodes, and it needs an AI model, speech-to-text and a voice. If it is still silent, try another model and voice |
| The agent talks about the wrong screen | The same customer may be signed in twice. Close the other tab, or sign in as another demo customer |

### Voice call test (25 December 2026, on the live site)

| Step | What the agent did |
|---|---|
| Call started on Home | Said hello and gave the Home opening line |
| "What is the interest rate on this loan?" | "The interest rate is eighteen percent per year." |
| Moved to Loan plan during the call | Switched to the Loan plan node: "This page shows your monthly payment." |
| "Will my loan surely be approved?" | "Approval is not guaranteed. The team checks every application before making a decision." |
| Moved to Payment | The call ended, because the agent is blocked there |

## Put it online

On Vercel, import the repo and add the same names from `.env` as Environment Variables, plus `SESSION_SECRET`
(any long random text). Files in `api/` become backend routes by themselves.
Anyone who can open the link can start calls on the test agent. So on the **Deployment** tab the agent is limited to this
website and to 30 calls a day.

## No secrets here

`.env` is in `.gitignore`. Only `.env.example`, which has empty values, is in this repo.
