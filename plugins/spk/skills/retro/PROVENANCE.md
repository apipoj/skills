# Reviewed upstream source

Adapted from [mattpocock/skills retro](https://github.com/mattpocock/skills/blob/49dd158d1076134a641b33efb035946536778336/skills/engineering/retro/SKILL.md)
at `49dd158d1076134a641b33efb035946536778336`, reviewed on 2026-10-14. This promoted engineering source has its own
immutable pin in the workflow contract and upstream lock; the reference base stays
`6654f6b60cd9d5be8b54c6fafe44346dabeb3b76`.

SPK turns the retrospective's top one or two lessons into project-local checks, each
proven to fail on the original mistake and pass on the corrected state, and keeps the rest
as ranked recommendations. It writes only inside the workspace, never commits, pushes or
weakens a gate, and leaves delivery to `poteto-mode` or `pr`. Existing checks and primary
session evidence take precedence over new rules or inferred session history.
