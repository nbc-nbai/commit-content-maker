#!/usr/bin/env python3
"""commit-to-content: turn a week of git commits into a digest an LLM can write posts from.
Usage: python3 collect.py [config.json] > digest.md
"""
import json, os, subprocess, sys, datetime

cfg_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "config.json")
cfg = json.load(open(cfg_path))
root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(cfg_path)), os.path.expanduser(cfg["root"])))
days = cfg.get("days", 7)
exclude = set(cfg.get("exclude_repos", []))
include = set(cfg.get("include_repos", []))
max_depth = cfg.get("max_depth", 3)

def git(d, *a):
    r = subprocess.run(["git", "-C", d, *a], capture_output=True, text=True)
    return r.stdout.strip()

repos = []
for dirpath, dirnames, _ in os.walk(root):
    depth = dirpath[len(root):].count(os.sep)
    if ".git" in dirnames:
        repos.append(dirpath); dirnames[:] = []; continue
    dirnames[:] = [d for d in dirnames if d not in ("node_modules", ".git") and depth < max_depth]

since = f"{days} days ago"
out = [f"# Commit digest — last {days} days (generated {datetime.date.today()})\n"]
for d in sorted(repos):
    name = os.path.relpath(d, root)
    if name in exclude or (include and name not in include):
        continue
    log = git(d, "log", f"--since={since}", "--no-merges", "--format=- %cs %s")
    if not log:
        continue
    stat = git(d, "diff", "--shortstat", f"HEAD@{{{since}}}", "HEAD") if git(d, "rev-list", "-1", f"--before={since}", "HEAD") else ""
    remote = git(d, "remote", "get-url", "origin")
    out.append(f"## {name}\nremote: {remote}\n{('change size: ' + stat) if stat else ''}\n{log}\n")
if len(out) == 1:
    out.append("_No commits in this window._\n")
print("\n".join(out))
