<!-- preview-quarto v1.0.0 -->
<!-- Shipped by ran-harness /setup. DO NOT EDIT this copy: /setup re-stamps it. -->

# Quarto website preview

- To preview, run `just preview-quarto` (`just preview-quarto <site>` when the repo has
  several). It is the only way to start one. Never write a port scan or a wait loop.
- Run it in the background. It prints `PREVIEW_READY <url>` when the site answers.
  Read the URL from that line. Never guess a port.
- A second run in the same worktree prints the same URL and exits.
- "Preview" means this live server. "Render" means a full build. Never start a
  full build unless asked.
- In a new worktree the script borrows the main checkout's built pages. If it
  says the first preview renders the whole site, tell the user before waiting.
- If the preview renders every page with no such line, stop and ask.
