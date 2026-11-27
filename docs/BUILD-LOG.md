# Build log

Waypoint is built by the factory copied from Family Chores on 27 Nov 2026, with its improvements (D19 off-peak pricing, D20 DeepSeek balance gate, delete and limit spec rules). Build agents: DeepSeek v4 pro. Review: Claude Sonnet. Specs and gate: Claude on the desktop. Budget: builds stop when the DeepSeek balance falls below $5 (FACTORY_MIN_BALANCE_USD), i.e. $15 spent of the $20 top-up.

## Results

| Issue | Size | Gates first pass | Debugger | Review (H/M/L) | Gate fixes | Build agents $ (metric) | Wall min | Notes |
|---|---|---|---|---|---|---|---|---|

## Log

- 2026-11-27: scaffold pushed (factory, profiles migration with roles, harness, decisions 0001–0005).
