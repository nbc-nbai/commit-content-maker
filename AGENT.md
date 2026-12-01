# Weekly content agent — instructions

Goal: one blog post + one LinkedIn post per week about what we actually built, drafted from git commits.

## Draft run (Sunday)
1. Run `python3 collect.py > drafts/digest-YYYY-MM-DD.md`.
2. Pick ONE theme from the digest (the most interesting thing built, not a changelog). If nothing worth posting, say so and stop.
3. Write the blog post as `drafts/blog-<slug>.html`, copying the structure, head tags, nav, footer and styles of the newest `blog-*.html` in `../NBAI site/`.
   - 500–800 words. Frame: problem → what we built → what we learned → CTA (work with us / grab the free agent).
   - Plain, specific, builder voice. No hype, no generic AI-site phrasing, no emojis.
4. Write `drafts/linkedin-<slug>.txt`: under 1,300 characters, hook in first line, 3–5 short paragraphs, link placeholder `https://the-no-brainer.com/blog-<slug>.html`, max 3 hashtags.
5. Check both drafts against `config.json`: no `banned_words`, nothing in `never_name`, no client/customer names, no prices or deal amounts. Generalize instead (e.g. "a food-service client", "an AI quoting tool").
6. Send Robert both drafts in chat and ask: approve / edit / skip.

## Publish run (after Robert approves in chat)
1. Move the blog file into `../NBAI site/`, add a card for it at the top of `blog.html` (match existing cards), add its URL to `sitemap.xml`.
2. `git add` ONLY those files and commit locally. NEVER `git push` — Robert pushes.
3. Post the LinkedIn copy to the No Brainer AI company page (linkedin.com/company/3712962/admin/) in the browser, as the page, not as Robert. Use the final blog URL.
4. Report: commit hash, files changed, LinkedIn post link. Remind Robert to push.
