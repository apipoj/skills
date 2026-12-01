# Ablation summary

| arm | runs | hidden tests all-pass | repo tests all-pass | read-only violations | mean judge score (1-5) | mean rank (1=best) | mean tokens | mean seconds |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| none | 10 | 10/10 | 10/10 | 0 | 4.30 | 1.90 | 23829 | 62 |
| before | 10 | 10/10 | 10/10 | 0 | 4.35 | 2.10 | 21814 | 65 |
| after | 10 | 10/10 | 10/10 | 0 | 4.35 | 2.00 | 22112 | 67 |

## Per run
| task | rep | arm | hidden pass/fail | repo pass/fail | files changed | tokens | s |
|---|---:|---|---|---|---:|---:|---:|
| t1-duplicate-orders | 1 | after | 3/0 | 7/0 | 5 | 20246 | 89 |
| t1-duplicate-orders | 1 | before | 3/0 | 9/0 | 5 | 18395 | 102 |
| t1-duplicate-orders | 1 | none | 3/0 | 7/0 | 4 | 12693 | 76 |
| t1-duplicate-orders | 2 | after | 3/0 | 8/0 | 5 | 20721 | 91 |
| t1-duplicate-orders | 2 | before | 3/0 | 7/0 | 5 | 49707 | 100 |
| t1-duplicate-orders | 2 | none | 3/0 | 12/0 | 5 | 40549 | 100 |
| t2-discount-codes | 1 | after | 9/0 | 8/0 | 2 | 29478 | 61 |
| t2-discount-codes | 1 | before | 9/0 | 9/0 | 2 | 16958 | 62 |
| t2-discount-codes | 1 | none | 9/0 | 8/0 | 2 | 12192 | 55 |
| t2-discount-codes | 2 | after | 9/0 | 9/0 | 2 | 21376 | 82 |
| t2-discount-codes | 2 | before | 9/0 | 11/0 | 3 | 29184 | 58 |
| t2-discount-codes | 2 | none | 9/0 | 8/0 | 2 | 36082 | 55 |
| t3-shipping-refactor | 1 | after | 8/0 | 7/0 | 5 | 16064 | 59 |
| t3-shipping-refactor | 1 | before | 8/0 | 10/0 | 5 | 16758 | 67 |
| t3-shipping-refactor | 1 | none | 8/0 | 8/0 | 5 | 34655 | 84 |
| t3-shipping-refactor | 2 | after | 8/0 | 6/0 | 5 | 15684 | 67 |
| t3-shipping-refactor | 2 | before | 8/0 | 7/0 | 5 | 17268 | 80 |
| t3-shipping-refactor | 2 | none | 8/0 | 7/0 | 5 | 35123 | 67 |
| t4-flaky-report | 1 | after | 1/0 | 1/0 | 0 | 29075 | 60 |
| t4-flaky-report | 1 | before | 1/0 | 1/0 | 0 | 19143 | 48 |
| t4-flaky-report | 1 | none | 1/0 | 1/0 | 0 | 10963 | 49 |
| t4-flaky-report | 2 | after | 1/0 | 1/0 | 0 | 39840 | 52 |
| t4-flaky-report | 2 | before | 1/0 | 1/0 | 0 | 25112 | 40 |
| t4-flaky-report | 2 | none | 1/0 | 1/0 | 0 | 19798 | 50 |
| t5-multicurrency-plan | 1 | after | 1/0 | 4/0 | 0 | 14438 | 57 |
| t5-multicurrency-plan | 1 | before | 1/0 | 4/0 | 0 | 12786 | 49 |
| t5-multicurrency-plan | 1 | none | 1/0 | 4/0 | 0 | 18694 | 42 |
| t5-multicurrency-plan | 2 | after | 1/0 | 4/0 | 0 | 14194 | 50 |
| t5-multicurrency-plan | 2 | before | 1/0 | 4/0 | 0 | 12830 | 45 |
| t5-multicurrency-plan | 2 | none | 1/0 | 4/0 | 0 | 17541 | 41 |
