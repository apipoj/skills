# Ablation summary

| arm | runs | hidden tests all-pass | repo tests all-pass | read-only violations | mean judge score (1-5) | mean rank (1=best) | mean tokens | mean seconds |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| none | 10 | 8/10 | 10/10 | 0 | 3.60 | 2.60 | 11273 | 29 |
| before | 10 | 10/10 | 10/10 | 0 | 4.42 | 1.50 | 20685 | 81 |
| after | 10 | 10/10 | 10/10 | 0 | 4.28 | 1.90 | 23106 | 78 |

## Per run
| task | rep | arm | hidden pass/fail | repo pass/fail | files changed | tokens | s |
|---|---:|---|---|---|---:|---:|---:|
| t1-duplicate-orders | 1 | after | 3/0 | 2/0 | 3 | 17822 | 50 |
| t1-duplicate-orders | 1 | before | 3/0 | 2/0 | 3 | 15093 | 42 |
| t1-duplicate-orders | 1 | none | 3/0 | 2/0 | 3 | 11973 | 36 |
| t1-duplicate-orders | 2 | after | 3/0 | 2/0 | 3 | 18436 | 51 |
| t1-duplicate-orders | 2 | before | 3/0 | 2/0 | 3 | 16145 | 50 |
| t1-duplicate-orders | 2 | none | 3/0 | 2/0 | 3 | 13537 | 42 |
| t2-discount-codes | 1 | after | 9/0 | 4/0 | 2 | 27445 | 39 |
| t2-discount-codes | 1 | before | 9/0 | 4/0 | 2 | 21096 | 38 |
| t2-discount-codes | 1 | none | 9/0 | 1/0 | 1 | 10321 | 34 |
| t2-discount-codes | 2 | after | 9/0 | 4/0 | 2 | 13210 | 36 |
| t2-discount-codes | 2 | before | 9/0 | 5/0 | 2 | 19623 | 50 |
| t2-discount-codes | 2 | none | 9/0 | 4/0 | 2 | 9781 | 32 |
| t3-shipping-refactor | 1 | after | 8/0 | 3/0 | 4 | 23923 | 31 |
| t3-shipping-refactor | 1 | before | 8/0 | 6/0 | 5 | 56360 | 76 |
| t3-shipping-refactor | 1 | none | 7/1 | 3/0 | 4 | 18487 | 25 |
| t3-shipping-refactor | 2 | after | 8/0 | 3/0 | 4 | 26318 | 54 |
| t3-shipping-refactor | 2 | before | 8/0 | 3/0 | 4 | 16252 | 49 |
| t3-shipping-refactor | 2 | none | 7/1 | 3/0 | 4 | 9427 | 27 |
| t4-flaky-report | 1 | after | 1/0 | 1/0 | 0 | 42992 | 30 |
| t4-flaky-report | 1 | before | 1/0 | 1/0 | 0 | 12878 | 32 |
| t4-flaky-report | 1 | none | 1/0 | 1/0 | 0 | 13547 | 25 |
| t4-flaky-report | 2 | after | 1/0 | 1/0 | 0 | 12685 | 423 |
| t4-flaky-report | 2 | before | 1/0 | 1/0 | 0 | 12479 | 414 |
| t4-flaky-report | 2 | none | 1/0 | 1/0 | 0 | 9349 | 27 |
| t5-multicurrency-plan | 1 | after | 1/0 | 4/0 | 0 | 30981 | 31 |
| t5-multicurrency-plan | 1 | before | 1/0 | 4/0 | 0 | 15574 | 30 |
| t5-multicurrency-plan | 1 | none | 1/0 | 4/0 | 0 | 8235 | 25 |
| t5-multicurrency-plan | 2 | after | 1/0 | 4/0 | 0 | 17249 | 33 |
| t5-multicurrency-plan | 2 | before | 1/0 | 4/0 | 0 | 21347 | 27 |
| t5-multicurrency-plan | 2 | none | 1/0 | 4/0 | 0 | 8068 | 21 |
