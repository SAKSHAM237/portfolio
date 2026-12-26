# Repository Workflow Rules

## Git Commit & Push After Every Completed Task

Repository: `https://github.com/SAKSHAM237/portfolio.git` (`SAKSHAM237/portfolio`)

Whenever a user prompt requests a task in this repository and the task is completed:

1. Verify the changes before committing (e.g., run `npm run build` whenever source, style, config, or HTML files were changed). Do not commit broken builds unless the user explicitly asks for a WIP commit.
2. Check `git status` and `git diff` to ensure only intended files are staged—never commit `node_modules/`, `dist/`, `.env*`, credentials, or unrelated local files.
3. Stage the relevant changes (`git add ...`), commit with a clear, concise commit message summarizing the completed task, and push to the `origin` remote (`git push origin <current-branch>`).
4. If the repository is missing its `origin` remote, configure `origin` to `https://github.com/SAKSHAM237/portfolio.git`.
5. If `README.md` becomes outdated because of a change to features, project structure, scripts, or configuration, update `README.md` in the same commit.
6. Report the commit hash and push status in the final reply. If pushing fails (e.g., auth error, conflict, or offline), do not force-push or bypass checks—report the exact error clearly.

## Notes

- Skip creating an empty commit if the user's prompt is purely informational (read-only question) with no file changes.
- Never use `--force` push, `--no-verify`, or destructive git commands unless the user explicitly instructs it.
