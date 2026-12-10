# Team workflow

## Who does what
| Agent | Responsible for | Writes only to | Not responsible for |
|---|---|---|---|
| chief-of-staff | Requirements, plan, briefs, routing questions and issues, owner updates | Nothing (it reports in chat) | Any design, copy or code |
| ux-designer | Users, journeys, screen states, interface copy | docs/ux/ | Visual design, components, code |
| design-systems | Tokens, components, patterns; component specs; system reviews; proposals and doc/code drifts | docs/design-system/ | Page layouts, copy, code |
| ui-designer | Layout, type, colour, spacing, imagery, motion and visual states, as HTML designs | docs/designs/ | Copy (uses UX's), new components (asks design-systems), code |
| qa-reviewer | Independent verdict on each stage against its brief and the references | docs/reviews/ | Fixing anything |
| builder (general-purpose, only when the owner asks) | Building approved designs into `src/` | src/, tests/ | Changing designs |
| qa-lead + qa-* | Full test cycle of the built site | qa/ | Design review |

## Order and dependencies
```
0 Owner kickoff ─┬─> 1 UX ──────────────┐
                 └─> 2 DS spec + inventory ┴─> 3 Review A ─> 4 UI designs ─> 5 DS review ─> 6 Review B ─> 7 Owner sign-off ─> 8 Build ─> 9 Review C + QA cycle ─> 10 Owner release
```
- 1 and 2 run in parallel; 2 reads UX journeys as they land.
- 4 needs Review A passed: UX files and the component spec.
- 8 needs the owner's sign-off on the designs (7).
- A step's output counts only after its review passes.

## Checkpoints
| # | When | Who checks | Passes when |
|---|---|---|---|
| 0 | Before work | Owner, via chief-of-staff | Brief scope confirmed; open decisions in references/README.md answered or parked |
| A | After UX + DS spec | qa-reviewer | Every in-scope screen has journeys, all states, copy; spec names only existing components or PROPOSED ones |
| B | After UI designs | design-systems, then qa-reviewer | Designs use the spec and tokens; follow tjori-direction, motion, accessibility; 375 / 768 / 1366 shown; copy matches UX |
| — | After B | Owner | Designs approved (docs/designs/index.html); proposals accepted or rejected |
| C | After build | design-systems, qa-reviewer, qa-lead | Matches approved designs; tests pass (no new failures); every "Preserve" item in the brief still works |

## Hand-offs
- Every brief from the chief-of-staff: goal, context (file paths), what to
  create, acceptance criteria, limits, report format.
- Every report back: what was made (paths), criteria met / not met, open
  questions. Under 250 words.
- Issues go back to the agent that owns them (table above), with where,
  which criterion and what done looks like. Two failed rounds on the same
  issue go to the owner.
