# @platforma-open/milaboratories.immune-assay-data.ui

## 1.18.1

### Patch Changes

- 9561fd3: - Alignment requests memory from the number of target sequences instead of a fixed 64 GiB; the Memory setting, when set, is a minimum
  - Alignment uses 2 CPUs by default and caps MMseqs2's memory below the granted amount
  - File conversion and merge steps request memory from their input size, or 4 GiB, instead of a fixed 8 or 16 GiB
  - The Memory and CPU settings take effect for alignment and sequence match; Memory is a minimum there too
  - When several assay sequences match a clone equally well, the one with the highest identity is chosen, then the highest sequence id, the same way on every run
  - Excel import no longer runs out of memory on wide sheets
  - Sequence Match no longer runs out of memory when short assay sequences match many clones
  - Small bug fixes and improvements
- Updated dependencies [9561fd3]
  - @platforma-open/milaboratories.immune-assay-data.model@1.18.1

## 1.18.0

### Patch Changes

- a4e21b4: Update the SDK to 1.97.
- Updated dependencies [0114d4c]
- Updated dependencies [a4e21b4]
  - @platforma-open/milaboratories.immune-assay-data.model@1.18.0

## 1.17.3

### Patch Changes

- 9c8c7c9: Give the "Assay sequence column" dropdown a `data-testid` (`assay-sequence-column`), so end-to-end tests can find it among the other dropdowns of the settings.
  - @platforma-open/milaboratories.immune-assay-data.model@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies [3195888]
  - @platforma-open/milaboratories.immune-assay-data.model@1.17.2

## 1.12.1

### Patch Changes

- a81833a: Release every package through npm trusted publishing (OIDC) so each package's trusted publisher is used before it expires.
- Updated dependencies [a81833a]
  - @platforma-open/milaboratories.immune-assay-data.model@1.13.1

## 1.12.0

### Minor Changes

- 6ca6a1a: Support dataset filters from Repertoire Labeling and other subset columns

  - The dataset can now be narrowed by one of its subset columns (for example a Repertoire Labeling label or a Lead Selection pick): only the subset's clonotypes are matched against the assay.
  - The dataset filter is part of the block's template parameters, so a template made from a filtered block reproduces the filtered run.
  - Outputs computed on a subset carry the subset's column id in `pl7.app/inputSubset`, and their trace starts from the filter, so labels name the subset.
  - On peptide data, the short-peptide k-mer override is decided from the subset's peptides only.
  - The clone and unique-value tables no longer pin memory and CPU: the step sizes itself from its input.

### Patch Changes

- Updated dependencies [6ca6a1a]
  - @platforma-open/milaboratories.immune-assay-data.model@1.13.0
  - @platforma-open/milaboratories.immune-assay-data.kind@1.2.0

## 1.11.0

### Minor Changes

- e4f8069: Hide the multiple sequence alignment entry point for peptide datasets, including the table cell button.

## 1.10.3

### Patch Changes

- Updated dependencies [1465cbb]
  - @platforma-open/milaboratories.immune-assay-data.kind@1.1.2
  - @platforma-open/milaboratories.immune-assay-data.model@1.12.3

## 1.10.2

### Patch Changes

- Updated dependencies [d352b0b]
  - @platforma-open/milaboratories.immune-assay-data.kind@1.1.1
  - @platforma-open/milaboratories.immune-assay-data.model@1.12.2

## 1.10.1

### Patch Changes

- c85abca: Show a loading state in "Sequence column to match" while the options update. After a dataset
  change the dropdown showed the old dataset's options until the new list arrived. The model now
  returns the options with the dataset ref they belong to. The UI disables the dropdown and shows
  a spinner until the options for the selected dataset arrive. A target that is not in the new
  list is cleared. Without a dataset the dropdown is disabled with a hint.
- Updated dependencies [c85abca]
- Updated dependencies [c85abca]
  - @platforma-open/milaboratories.immune-assay-data.model@1.12.1

## 1.10.0

### Minor Changes

- 3ced003: Fix trace gap

### Patch Changes

- Updated dependencies [3ced003]
  - @platforma-open/milaboratories.immune-assay-data.model@1.12.0
  - @platforma-open/milaboratories.immune-assay-data.kind@1.1.0

## 1.9.7

### Patch Changes

- cc21221: Handle empty columns in imported assay files: fully empty headerless columns are skipped, and a headerless column that contains data now produces a clear import error instead of crashing the workflow prerun with "invalid index type: undefined". The header-uniqueness check now applies to named columns only.

## 1.9.6

### Patch Changes

- Updated dependencies [1496183]
  - @platforma-open/milaboratories.immune-assay-data.model@1.11.0

## 1.9.5

### Patch Changes

- 52688ec: Offer scFv construct sequences as a match target

  Datasets from scFv clonotyping expose the whole VH-linker-VL construct as a
  single `pl7.app/vdj/scFv-sequence` column alongside the per-chain sequence
  columns. It is now listed in "Sequence column to match", so an assay table
  carrying full construct sequences can be matched directly instead of against a
  single chain. Datasets without such columns are unaffected.

  SDK Update

- Updated dependencies [52688ec]
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.5

## 1.9.4

### Patch Changes

- ec0c7d6: Allow to configure mmseqs2 --max-seqs parameter to improve recall results
- Updated dependencies [ec0c7d6]
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.4

## 1.9.3

### Patch Changes

- ac20364: Bump everything to fix docker image
- Updated dependencies [ac20364]
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.3

## 1.9.2

### Patch Changes

- d2b5924: Fix the per-row "Open" button showing "Please select at least one sequence
  column and two or more rows to run alignment" instead of the alignment view.
  Bumping the multiple sequence alignment component to 1.47.18 pulls the fix where
  a linker-based row selection expands to all clonotypes matched to the assay
  sequence instead of collapsing to no rows. Also bumps the rest of the SDK and
  visualization libraries to latest.
- Updated dependencies [d2b5924]
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.2

## 1.9.1

### Patch Changes

- 2036371: Migrate onto the block-tools structurer (tool-managed layout: oxlint/oxfmt,
  ts-builder, regenerated configs) and bump the SDK to latest (model/ui-vue
  1.79.14, workflow-tengo 6.6.3, tengo-builder 4.0.8). No block behavior change —
  the model was already on BlockModelV3.
- Updated dependencies [2036371]
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.1

## 1.9.0

### Minor Changes

- cd67e1a: Add "Sequence Match" matching mode — a recall-guaranteed, alignment-free match that reports every target containing an assay sequence as an exact substring (the deterministic equivalent of an MMseqs2 id=1/cov=1 search). Implemented in a new `sequence-match` Python software package using polars' Aho-Corasick scan. Exposed via a top-level "Matching mode" control (Alignment vs Sequence Match); Sequence Match hides the MMseqs2-only controls and is gated to same-alphabet assay/target pairs.

### Patch Changes

- Updated dependencies [cd67e1a]
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.0

## 1.8.0

### Minor Changes

- baeb04e: Accept peptide datasets alongside VDJ clonotypes; rename to "Sequence Assay Data".

  The block now discovers peptide-extraction anchors (`pl7.app/variantKey`) in addition to bulk and single-cell VDJ; target-column selection branches on the dataset axis. A new retentive `modality` model output exposes `'peptide' | 'antibody_tcr'` derived from the dataset spec. The UI applies modality-aware threshold defaults — antibody/TCR keeps the previous BLOSUM defaults (`alignment-score / 0.9 / 0.95`); peptide flips to exact-match (`sequence-identity / 1.0 / 1.0`). Switching between datasets of the same modality preserves user-tuned thresholds; legacy projects' tuning is preserved via `lastAppliedModality: 'antibody_tcr'` in `upgradeLegacy`.

  Block-emitted column and axis names are now modality-neutral — `pl7.app/assay-data/*`, `pl7.app/assay/queryCount`, `pl7.app/sequence` (assay sequence), `pl7.app/assay/sequenceId`, `pl7.app/assay/sequenceIdLabel`, `pl7.app/link`. The `assay/` and `assay-data/` sub-namespaces remain; modality is recovered by consumers from the natural input axis on each column. Downstream blocks consuming via axis-anchored queries are unaffected.

  Short-peptide k-mer override: when the shortest input peptide is below 10 aa, the MMseqs2 prefilter is reconfigured for short sequences (`-k 5 --spaced-kmer-mode 0 --min-ungapped-score 0 -s 7.5 -e inf`). The spec called only for `-k 5`; the additional flags were required empirically to make sub-7-aa exact matches actually return hits — defaults silently filter them. Mirrors clonotype-clustering's `highPrecision` short-CDR mode. The override takes precedence over Fast mode's hardcoded `-k 7`.

  Block catalog name changes from "Immune Assay Data" to "Sequence Assay Data"; `block.meta.tags` gains `peptide`; description and long-form docs rewritten to be modality-neutral. The block ID, npm package name, and directory remain `immune-assay-data` — technical identifiers unchanged.

  UI: `isAssayColumn` and `isSequenceColumn` predicates updated for neutral names and the peptide variant axis; `isSequenceColumn` now reads both VDJ-namespaced and neutral `isAssemblingFeature` annotations so peptide aa columns are default-selected in the MSA dialog. Empty-state alert, target-dropdown label/tooltip, and coverage-threshold tooltip rewritten to drop VDJ flavor.

- fab9f9c: Migrate block to BlockModelV3. Unified `BlockData` (UI-shaped persistence); `.args` lambda derives the workflow-visible shape and validates by throw; `.prerunArgs` projects `fileHandle` for the file-import prerun. Persisted V1 state preserved via `DataModelBuilder.upgradeLegacy`. UI bindings move to `app.model.data`; `defineApp` → `defineAppV3`.

  `defaultBlockLabel` is no longer stored: the args lambda and the subtitle derive it inline from `data.fileHandle + data.settings` (via the pure `getFileNameFromHandle`). The `syncDefaultBlockLabel` output→args watcher is removed.

  The file-bytes watcher in `MainPage.vue` is preserved with a comment: it remains an `outputs → data` write, but the parsing function is deterministic on the input bytes, so multi-client writes are idempotent.

### Patch Changes

- Updated dependencies [baeb04e]
- Updated dependencies [fab9f9c]
  - @platforma-open/milaboratories.immune-assay-data.model@1.9.0

## 1.7.1

### Patch Changes

- 002abd6: update dependencies

## 1.7.0

### Minor Changes

- 4a7083b: Fix assay file import to support remote (non-local) files

  Previously, column detection used `lsDriver.getLocalFileContent()` which only works for locally-mounted files. Files from remote storages would silently fail, leaving the block unconfigurable.

  Now uses a prerun workflow step to import the file and expose it as a blob, and `ReactiveFileContent` in the UI to read it via `blobDriver` — the same pattern used by samples-and-data. This works for both local and remote files.

### Patch Changes

- Updated dependencies [4a7083b]
  - @platforma-open/milaboratories.immune-assay-data.model@1.8.0

## 1.6.0

### Minor Changes

- de02090: Allow deduplication and minor fixes

### Patch Changes

- Updated dependencies [de02090]
  - @platforma-open/milaboratories.immune-assay-data.model@1.7.0

## 1.5.0

### Minor Changes

- c98d8b5: - Introduce fast mode for sequence match
  - Support XLSX file as assay data input

### Patch Changes

- Updated dependencies [c98d8b5]
  - @platforma-open/milaboratories.immune-assay-data.model@1.6.0

## 1.4.4

### Patch Changes

- 7b51d0b: Fix performance issue
- Updated dependencies [7b51d0b]
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.4

## 1.4.3

### Patch Changes

- Updated dependencies [59c14ff]
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.3

## 1.4.2

### Patch Changes

- c903a35: Add MSA
- b85d0b1: Update SDK again
- f5ad6b1: Add MSA
- Updated dependencies [c903a35]
- Updated dependencies [b85d0b1]
- Updated dependencies [f5ad6b1]
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.2

## 1.4.1

### Patch Changes

- f10bacb: Labels migration
- Updated dependencies [f10bacb]
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.1

## 1.4.0

### Minor Changes

- a47580b: Support custom block title

### Patch Changes

- Updated dependencies [a47580b]
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.0

## 1.3.4

### Patch Changes

- 35cde6e: Show running state for tables and graphs
- Updated dependencies [35cde6e]
  - @platforma-open/milaboratories.immune-assay-data.model@1.4.3

## 1.3.3

### Patch Changes

- f7fa342: update graph-maker version

## 1.3.2

### Patch Changes

- 8e80807: technical release
- 6d5fccb: technical release
- 0017c0f: technical release
- 9b40999: technical release
- Updated dependencies [8e80807]
- Updated dependencies [6d5fccb]
- Updated dependencies [0017c0f]
- Updated dependencies [9b40999]
  - @platforma-open/milaboratories.immune-assay-data.model@1.4.2

## 1.3.1

### Patch Changes

- 2183585: Full SDK update
- Updated dependencies [2183585]
  - @platforma-open/milaboratories.immune-assay-data.model@1.4.1

## 1.3.0

### Minor Changes

- 8e515a8: Support fasta file as assay data

## 1.2.3

### Patch Changes

- 56a1047: fix extensions for Windows

## 1.2.2

### Patch Changes

- Updated dependencies [7cc0824]
  - @platforma-open/milaboratories.immune-assay-data.model@1.4.0

## 1.2.1

### Patch Changes

- Updated dependencies [be23254]
  - @platforma-open/milaboratories.immune-assay-data.model@1.3.0

## 1.2.0

### Minor Changes

- bd219bf: Update SDK and bugfixes

### Patch Changes

- Updated dependencies [bd219bf]
  - @platforma-open/milaboratories.immune-assay-data.model@1.2.0

## 1.1.0

### Minor Changes

- 40fd1d2: Updated matching parameters. Handle empty results (no matching clonotypes). Fixed logic for assay sequence column detection. Allow for assay column selection.

### Patch Changes

- Updated dependencies [40fd1d2]
  - @platforma-open/milaboratories.immune-assay-data.model@1.1.0

## 1.0.1

### Patch Changes

- f59e17e: Initial release
- Updated dependencies [f59e17e]
  - @platforma-open/milaboratories.immune-assay-data.model@1.0.1
