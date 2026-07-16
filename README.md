# founderpulse

**A pulse check for solo founders who ship too fast to notice they're burning out.**

100% local. Zero dependencies. Zero signup. Your data never leaves your machine.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16-brightgreen.svg)
![Stars](https://img.shields.io/github/stars/BeetsC845/founderpulse?style=social)

---

## Why this exists

Indie hackers track MRR, users, commits, streaks. Nobody tracks the thing that actually ends the run: **shipping without stopping**. `founderpulse` reads your own git history, tells you honestly how long it's been since your last real break, and gives you a one-line pulse check before "one more feature" turns into a burnout post.

No dashboard. No account. No cloud. It's a CLI that reads a JSON file on your machine.

## Install & try it in 30 seconds

No install needed — run it straight from GitHub:

```bash
npx github:BeetsC845/founderpulse init
npx github:BeetsC845/founderpulse track ~/code/your-project
npx github:BeetsC845/founderpulse sync
npx github:BeetsC845/founderpulse status
```

Or clone it and link a local `pulse` command:

```bash
git clone https://github.com/BeetsC845/founderpulse
cd founderpulse
npm link
pulse init
```

## Commands

| Command | What it does |
|---|---|
| `pulse init` | Creates your local data store (`~/.founderpulse/data.json`) |
| `pulse track <path>` | Tracks a git repo so its commit history counts as "shipping" |
| `pulse untrack <path>` | Stops tracking a repo |
| `pulse sync` | Pulls recent commit dates from tracked repos into your log |
| `pulse ship [note]` | Manually logs that you shipped something today (no git needed) |
| `pulse rest [note]` | Logs a rest day. This is the one command that matters most |
| `pulse status` | Quick pulse check, right in your terminal |
| `pulse report [--days N] [--html]` | Full calendar view; `--html` writes a shareable report file |

## What it looks like

```
$ pulse status

pulse: BURNOUT RISK
shipping streak: 12 days without a break
this week: shipped on 6/7 days
rest: no rest day logged yet
```

```
$ pulse report --days 14

  2026-07-03  ░ █ █ █ █ █ █
  2026-07-10  █ █ █ █ █ █ ▣

  █ shipped   · rest   ▣ both   ░ nothing logged
```

`pulse report --html` writes a self-contained, dark-mode `founderpulse-report.html` — a shareable calendar heatmap of your shipping-vs-resting pattern. Good for a gut-check, better for a "here's my last 90 days" post.

## How the pulse score works

No black box — this is the entire scoring logic:

- **Shipping streak**: consecutive days (before today) with logged shipping activity and no rest day, walking backward until a rest day or an unlogged gap breaks the chain.
- **Days since rest**: days since your most recently logged rest day. This is the primary signal.
- 🟢 **Steady** — rested within the last 5 days
- 🟡 **Pushing it** — 5–9 days since your last rest
- 🔴 **Burnout risk** — 10+ days since your last rest (or, if you've never logged one, 10+ day shipping streak)

These thresholds are opinionated defaults, not medical advice. Read `src/score.js` — it's under 80 lines — and change them if your rhythm is different.

## Privacy

- Everything lives in `~/.founderpulse/data.json` on your machine.
- No network calls. No analytics. No telemetry. Check `src/` — there's no `fetch`, no `http`, no external service anywhere in this codebase.
- `pulse report --html` writes a file locally; nothing is uploaded anywhere.

## Roadmap

- [ ] `pulse export` — plain CSV export of your logs
- [ ] Multi-repo weighting (some projects matter more than others)
- [ ] Optional Slack/Discord webhook for a daily pulse DM to yourself
- [ ] VS Code status bar extension

PRs welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## Contributing

Issues and PRs are genuinely welcome, especially from other people building solo and shipping fast. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT — see [LICENSE](LICENSE).

---

*Built by a solo founder who needed this tool to exist before he could build the other five things on his roadmap.*
