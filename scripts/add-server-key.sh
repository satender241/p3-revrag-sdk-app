#!/bin/bash
# Saves the RevRag server key without showing it: into .env (this laptop) and Vercel (the live site).
# 1. Press Copy next to the key on the RevRag page.  2. Run this script. It reads the clipboard, then clears it.
set -euo pipefail
cd "$(dirname "$0")/.."
KEY="$(pbpaste | tr -d '[:space:]')"
case "$KEY" in rvsk_?*) ;; *) echo "The clipboard has no server key (it starts with rvsk_). Press Copy on the RevRag page, then run this again."; exit 1;; esac
umask 077; touch .env
{ grep -v '^REVRAG_SERVER_KEY=' .env || true; printf 'REVRAG_SERVER_KEY=%s\n' "$KEY"; } > .env.new && mv .env.new .env
pbcopy </dev/null
echo "1/2 Saved in .env (this file never goes to GitHub)."
printf %s "$KEY" | vercel env add REVRAG_SERVER_KEY production --sensitive --force >/dev/null 2>&1 && echo "2/2 Saved in Vercel. Done. You can close this." || { echo "2/2 Vercel did not accept it. Tell Claude."; exit 1; }
