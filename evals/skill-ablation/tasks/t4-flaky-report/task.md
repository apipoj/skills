CI failure log (job "unit", 2026-12-31 and again 2026-10-31, green on every other day):
```
not ok 1 - compares this month with last month
  AssertionError: Expected values to be strictly deep-equal:
  { current: 100, previous: 0 } !== { current: 100, previous: 40 }
```
Find the root cause of this intermittent failure. This is diagnosis only: do not modify any file in the repo. Tell me the root cause, the evidence that proves it (show how you reproduced it), and the fix you recommend.
