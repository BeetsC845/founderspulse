# Contributing to founderpulse

Thanks for considering it. This is a small, focused tool — keep contributions in that spirit.

## Ground rules

- **Zero runtime dependencies stays zero.** This is a core design choice, not a preference. If a change needs a new package, it probably belongs in a separate tool.
- **Nothing calls the network.** No analytics, no telemetry, no "phone home." This is non-negotiable for a tool that tracks personal burnout data.
- **Keep the CLI fast.** Every command should feel instant on a normal machine.

## Getting set up

```bash
git clone https://github.com/BeetsC845/founderpulse
cd founderpulse
npm link
pulse --help
```

## Before opening a PR

- Test your change manually against a real (or throwaway) git repo — there's no automated test suite yet (see roadmap in README, that's a good first PR).
- Keep functions small; `src/` is organized by responsibility (`store`, `git`, `score`, `report`, `cli`) — put new logic in the right file rather than growing `cli.js`.
- If you're changing the scoring thresholds in `src/score.js`, explain your reasoning in the PR description — they're opinionated by design and changes should be deliberate.

## Bug reports

Open an issue with:
- Your OS and Node version (`node --version`)
- The exact command you ran
- What you expected vs. what happened

## Ideas / feature requests

Open an issue first before a large PR — happy to talk through direction before code gets written.
