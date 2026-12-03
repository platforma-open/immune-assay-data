---
"@platforma-open/milaboratories.immune-assay-data": patch
"@platforma-open/milaboratories.immune-assay-data.model": patch
"@platforma-open/milaboratories.immune-assay-data.ui": patch
"@platforma-open/milaboratories.immune-assay-data.workflow": patch
---

- Alignment requests memory from the number of target sequences instead of a fixed 64 GiB; the Memory setting overrides it
- Alignment uses 2 CPUs by default and caps MMseqs2's memory below the granted amount
- Small bug fixes and improvements
