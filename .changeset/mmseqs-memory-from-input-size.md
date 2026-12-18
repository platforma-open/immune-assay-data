---
"@platforma-open/milaboratories.immune-assay-data": patch
"@platforma-open/milaboratories.immune-assay-data.model": patch
"@platforma-open/milaboratories.immune-assay-data.ui": patch
"@platforma-open/milaboratories.immune-assay-data.workflow": patch
"@platforma-open/milaboratories.immune-assay-data.sequence-match": patch
"@platforma-open/milaboratories.immune-assay-data.xlsx-to-csv": patch
---

- Alignment requests memory from the number of target sequences instead of a fixed 64 GiB; the Memory setting, when set, is a minimum
- Alignment uses 2 CPUs by default and caps MMseqs2's memory below the granted amount
- File conversion and merge steps request memory from their input size, or 4 GiB, instead of a fixed 8 or 16 GiB
- The Memory and CPU settings take effect for alignment and sequence match; Memory is a minimum there too
- When several assay sequences match a clone equally well, the one with the highest identity is chosen, then the highest sequence id, the same way on every run
- Excel import no longer runs out of memory on wide sheets
- Sequence Match no longer runs out of memory when short assay sequences match many clones
- Small bug fixes and improvements
