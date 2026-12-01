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
