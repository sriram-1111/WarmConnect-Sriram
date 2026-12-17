# GitHub collaboration

Owner opens https://github.com/sriram-1111/WarmConnect → Settings → Collaborators under Access → Add people. Enter each teammate's exact GitHub handle, verify identity and send invitation. Each accepts before cloning. Use GitHub CLI login or Git Credential Manager. Never share a token.

Each person runs
```sh
git clone https://github.com/sriram-1111/WarmConnect.git
cd WarmConnect
git branch --show-current
git switch -c feature/frontend-core
```

Replace the last branch with your own from team-responsibilities.md. Run README setup. Work only on assigned files. Coordinate interface changes with both owners first.

```sh
git status -sb
git diff
git add frontend/src/pages/donor/index.jsx
git diff --cached
git commit -m "Show donor lot status"
git push -u origin HEAD
```

Replace the example file and message with your changes. Keep commits small. On GitHub use Compare & pull request into main. Explain checks and gaps. Another teammate reviews Files changed, tests locally, checks CI and approves or requests changes. Coordinator merges after approval, then runs integrated tests. No direct main pushes after setup. Under Settings → Rules → Rulesets add an active branch ruleset targeting main requiring a PR, one approval and the verify check once available. If unavailable enforce manually.

Before integrating, commit your own changes and run
```sh
git fetch origin
git merge origin/main
```
If conflicts occur, read git status, compare both sides with the owner, edit to preserve both intended changes, remove conflict markers, stage resolved files and run git merge --continue. Use git merge --abort to back out of an unresolved merge started with a clean tree. Rerun tests and push normally. Never force push or overwrite another person's work.
