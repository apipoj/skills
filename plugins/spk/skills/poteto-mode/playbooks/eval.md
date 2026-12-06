# Evaluation

Scale the design to the change: skip a full evaluation for mechanical fixes, and use only the controls that can change the merge decision.

Before running anything, freeze the variants, tasks, grading checks, exclusion rule and promote threshold. Pair the variant against an unmodified control arm on identical task and model cells. Add a negative-control task when the edit could over-trigger or bloat unrelated work. For a multi-part edit, run an ablation (a minimal subset or leave-one-out) so dead clauses do not ride along. Define deterministic behavioral checks first; write a short rubric only for subjective dimensions a judge must score.

Give each candidate an isolated but equivalent fixture and the same ordinary prompt. Keep the rubric, other candidates and variant labels out of candidate instructions. Pilot the baseline once to rule out ceiling or floor effects. Run at least two independent trials per cell when variance could flip the verdict, report the spread, and call gaps inside the noise inconclusive.

Run objective acceptance checks first, and skip the judge when they decide the outcome. Otherwise blind a reviewer from another vendor to variant identity and compare artifacts using one rubric; when no other vendor is available, say so. For pairwise judging, swap the A/B order across two passes, count order flips as ties, and check whether winners are simply longer.

Confirm from transcripts, not self-reports, that the treatment opened the variant and the control never read sibling variants, git history or other runs. When runs drop out or ignore the manipulation, report totals over all assigned runs before any per-protocol slice. Record discarded or failed runs, variability and tool limitations. When the output is prose or judgment, include blinded baseline and variant pairs so the operator can judge quality directly. Separate measured behavior from self-reports and offline corpus validation, and recommend whether to promote, trim or reject the variant.
