# commit-to-content

Turn your week of git commits into a blog post and a LinkedIn post — drafted by an AI agent, approved by you.

- `collect.py` — walks a folder of repos, collects the last N days of commits into a markdown digest. No API keys, no GitHub tokens: just local git.
- `config.example.json` — copy to `config.json`; set `root`, repos to include/exclude, banned words, and names that must never appear.
- `AGENT.md` — the instructions the agent follows (draft → you approve → publish).

Works with any agent that can run a shell command and read files (Claude, Codex, etc.). Schedule the draft run weekly; approve Monday.

```
cp config.example.json config.json
python3 collect.py > digest.md
```

## Web UI (`web/`)

Hosted version: enter a GitHub handle, see your commits, get 3 post ideas with ready-to-paste LinkedIn copy and blog outlines.

- GitHub is read **in the browser** (public repos; optional token for private repos, never sent to the server).
- `netlify/functions/suggest.mjs` calls Claude with your key and rate-limits by email, IP and a global daily cap.
- Leads land in Netlify Forms (`content-leads`).
- White-label: edit the `BRAND` object at the bottom of `web/index.html` and the CSS variables at the top.

Deploy on Netlify with **base directory = `web`** and set env vars:
`ANTHROPIC_API_KEY` (required), `ANTHROPIC_MODEL`, `PER_EMAIL_DAILY` (3), `PER_IP_DAILY` (10), `GLOBAL_DAILY` (200), `UNLIMITED_EMAILS` (comma list, skips limits), `BRAND_CTA_URL`. Only successful generations count toward limits.
