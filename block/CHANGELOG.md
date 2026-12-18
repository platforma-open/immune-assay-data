# @platforma-open/milaboratories.immune-assay-data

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

## 1.18.0

### Patch Changes

- 0114d4c: Declare `applyParams`, so template params land on a configured block without touching its view state, resources or a local assay file the params do not carry. A block created from params gets the same data as before.
- a4e21b4: Update the SDK to 1.97.

## 1.17.3

### Patch Changes

- 9c8c7c9: Give the "Assay sequence column" dropdown a `data-testid` (`assay-sequence-column`), so end-to-end tests can find it among the other dropdowns of the settings.

## 1.17.2

### Patch Changes

- 3195888: Update the SDK and build the dataset list with buildDatasetOptions (requireEnrichments: false), replacing the custom merge of datasets and their subset filters.

## 1.9.1

### Patch Changes

- a81833a: Release every package through npm trusted publishing (OIDC) so each package's trusted publisher is used before it expires.

## 1.9.0

### Minor Changes

- 6ca6a1a: Support dataset filters from Repertoire Labeling and other subset columns

  - The dataset can now be narrowed by one of its subset columns (for example a Repertoire Labeling label or a Lead Selection pick): only the subset's clonotypes are matched against the assay.
  - The dataset filter is part of the block's template parameters, so a template made from a filtered block reproduces the filtered run.
  - Outputs computed on a subset carry the subset's column id in `pl7.app/inputSubset`, and their trace starts from the filter, so labels name the subset.
  - On peptide data, the short-peptide k-mer override is decided from the subset's peptides only.
  - The clone and unique-value tables no longer pin memory and CPU: the step sizes itself from its input.

## 1.8.1

### Patch Changes

- f031f92: Update SDK: PlAgDataTable no longer recreates its grid in an endless loop

## 1.8.0

### Minor Changes

- e4f8069: Hide the multiple sequence alignment entry point for peptide datasets, including the table cell button.

## 1.7.3

### Patch Changes

- 1465cbb: Accept synthetic-repertoire-profiler datasets

  A profiler dataset could be picked as the input, but its sequence dropdown stayed empty
  ("The selected dataset has no sequence columns"), and a run would have failed on a missing
  `pl7.app/sequenceLength` column. Both blocks decided the input's modality from the
  `pl7.app/variantKey` axis name, which several producers share, so a profiler dataset was
  read as peptide and only peptide sequence columns were offered.

  The block now reads the `pl7.app/modality` declaration the profiler stamps into that axis
  domain, falling back to the per-producer run-id keys for producers that declare nothing.
  A designed-library run is its own `amplicon` modality: its whole-variant and per-region
  sequence columns are offered, matching runs with the antibody/TCR thresholds rather than
  the short-peptide ones, and outputs are labelled variants. A profiler run that declares
  itself `vdj` is treated as antibody/TCR data.

## 1.7.2

### Patch Changes

- a937141: Upgrade SDK
- c85abca: Fix an empty "Sequence column to match" dropdown for bulk datasets. The probe that decides
  whether a dataset is paired searched the whole result pool for a `pl7.app/vdj/sequence`
  column with `pl7.app/vdj/scClonotypeChain/index: "primary"`. In a project with a single-cell
  MiXCR block, the probe matched that block's columns and marked every bulk dataset as paired.
  The paired matcher then found no sequence column on the bulk `clonotypeKey` axis, so
  `targetOptions` was empty and Run stayed disabled. The probe and the scFv probe are now
  scoped to the dataset's clonotype axis, in the same way as the matchers that follow them.
- c85abca: Show a loading state in "Sequence column to match" while the options update. After a dataset
  change the dropdown showed the old dataset's options until the new list arrived. The model now
  returns the options with the dataset ref they belong to. The UI disables the dropdown and shows
  a spinner until the options for the selected dataset arrive. A target that is not in the new
  list is cleared. Without a dataset the dropdown is disabled with a hint.

## 1.7.1

### Patch Changes

- dbca5e3: Fix the kind refusing the column id the block itself writes. `targetRef` holds an id minted by `resultPool.getCanonicalOptions`, which is an _anchored_ key; `isColumnUniversalId` recognizes only the newer key forms and rejects those, so applying a template exported from this block failed with "'targetRef' must be a sequence column identifier." Both forms are now accepted, matching what `clonotype-clustering`, `clonotype-enrichment`, `clonotype-space` and `redefine-clonotypes` already do.

## 1.7.0

### Minor Changes

- 3ced003: Fix trace gap

## 1.6.1

### Patch Changes

- cc21221: Handle empty columns in imported assay files: fully empty headerless columns are skipped, and a headerless column that contains data now produces a clear import error instead of crashing the workflow prerun with "invalid index type: undefined". The header-uniqueness check now applies to named columns only.

## 1.6.0

### Minor Changes

- 1496183: Treat imported receptor sets as receptors, not as peptides

  `import-vdj-data` emits bare imported sets — amino-acid variable domains with no gene calls and
  no counts — on `pl7.app/variantKey`, the axis peptide-extraction already uses. The block read
  that axis NAME as "peptide" in three places, so such a dataset could be selected and then went
  nowhere:

  - **The sequence-column picker was empty.** For `variantKey` the block installed the peptide
    matcher (`pl7.app/sequence` + `pl7.app/feature: peptide`), which matches nothing an imported
    set emits. `targetRef` is required, so Run never enabled.
  - **The workflow would have panicked** the moment the picker was fixed: the same test required
    a `pl7.app/sequenceLength` column that an imported set does not carry, and the run died on
    `"Peptide input is missing required pl7.app/sequenceLength column"` — naming a column the
    scientist never chose. Downstream of that flag, the short-peptide k-mer override (k=5,
    relaxed prefilter) would have been applied to ~120 aa variable domains.
  - **The UI applied peptide thresholds** — sequence-identity at 1.0/1.0 rather than
    alignment-score at 0.9/0.95 — and the outputs were labelled "Matched Peptides" and
    "Peptide to assay link".

  The question is now asked of the axis DOMAIN, which is the only thing that separates the three
  producers sharing that axis: `pl7.app/peptide/extractionRunId` is peptide-extraction,
  `pl7.app/repertoire/extractionRunId` is synthetic-repertoire-profiler, and
  `pl7.app/vdj/clonotypingRunId` is an imported receptor set. Peptide behaviour is unchanged.

  The workflow's copy lives in a new `modality.lib.tengo` shared by `main` and `build-outputs`,
  which previously tested the axis independently — a disagreement between them would have sent a
  dataset down the peptide alignment path while labelling its outputs as clones.

  Paired imported sets take the per-chain matcher. Legacy MiXCR single-cell declares pairing on
  the axis name; an imported set declares it only in the `pl7.app/vdj/scClonotypeChain` column
  domain, so the block probes for such a column instead of trusting the axis. A single-chain
  imported set is bulk-shaped and takes the unfiltered matcher, as bulk MiXCR does.

  The scFv probe is now skipped for peptides rather than for `variantKey`, so it reaches imported
  sets. They carry no scFv column today, so nothing is offered — the guard just stops being wrong
  about why.

## 1.5.7

### Patch Changes

- 52688ec: Offer scFv construct sequences as a match target

  Datasets from scFv clonotyping expose the whole VH-linker-VL construct as a
  single `pl7.app/vdj/scFv-sequence` column alongside the per-chain sequence
  columns. It is now listed in "Sequence column to match", so an assay table
  carrying full construct sequences can be matched directly instead of against a
  single chain. Datasets without such columns are unaffected.

  SDK Update

## 1.5.6

### Patch Changes

- ec0c7d6: Allow to configure mmseqs2 --max-seqs parameter to improve recall results

## 1.5.5

### Patch Changes

- 48ac37e: Upgrade SDK

## 1.5.4

### Patch Changes

- ac20364: Bump everything to fix docker image

## 1.5.3

### Patch Changes

- 825be83: Complete the block-tools structurer migration: move the block facade to the
  managed `block/src` layout and regenerate the package manifests and CI
  workflows. This adds the `--registry-serve-url` flag that the bumped block-tools
  now requires for `block-tools publish`, fixing the block-registry publish step
  that failed after the SDK bump.

## 1.5.2

### Patch Changes

- Updated dependencies [d2b5924]
  - @platforma-open/milaboratories.immune-assay-data.ui@1.9.2
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.2
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.14.2

## 1.5.1

### Patch Changes

- Updated dependencies [2036371]
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.1
  - @platforma-open/milaboratories.immune-assay-data.ui@1.9.1
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.14.1

## 1.5.0

### Minor Changes

- cd67e1a: Add "Sequence Match" matching mode — a recall-guaranteed, alignment-free match that reports every target containing an assay sequence as an exact substring (the deterministic equivalent of an MMseqs2 id=1/cov=1 search). Implemented in a new `sequence-match` Python software package using polars' Aho-Corasick scan. Exposed via a top-level "Matching mode" control (Alignment vs Sequence Match); Sequence Match hides the MMseqs2-only controls and is gated to same-alphabet assay/target pairs.

### Patch Changes

- Updated dependencies [cd67e1a]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.14.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.10.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.9.0

## 1.4.1

### Patch Changes

- 2816b0f: Fix unstable CIDs from non-canonical Tengo map iteration in `extract-unique-values.tpl.tengo`.
- Updated dependencies [2816b0f]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.13.1

## 1.4.0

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
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.13.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.9.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.8.0

## 1.3.6

### Patch Changes

- 9608716: Update ts-builder version (for opportunity to build block on Windows), add supported platforms (block is not available on Windows Built-In)

## 1.3.5

### Patch Changes

- @platforma-open/milaboratories.immune-assay-data.workflow@1.12.1

## 1.3.4

### Patch Changes

- Updated dependencies [5f43c2b]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.12.0

## 1.3.3

### Patch Changes

- Updated dependencies [ac74170]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.11.0

## 1.3.2

### Patch Changes

- Updated dependencies [29a44a2]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.10.0

## 1.3.1

### Patch Changes

- Updated dependencies [002abd6]
  - @platforma-open/milaboratories.immune-assay-data.ui@1.7.1

## 1.3.0

### Minor Changes

- 4a7083b: Fix assay file import to support remote (non-local) files

  Previously, column detection used `lsDriver.getLocalFileContent()` which only works for locally-mounted files. Files from remote storages would silently fail, leaving the block unconfigurable.

  Now uses a prerun workflow step to import the file and expose it as a blob, and `ReactiveFileContent` in the UI to read it via `blobDriver` — the same pattern used by samples-and-data. This works for both local and remote files.

### Patch Changes

- Updated dependencies [4a7083b]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.9.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.8.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.7.0

## 1.2.23

### Patch Changes

- Updated dependencies [36ed105]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.8.1

## 1.2.22

### Patch Changes

- Updated dependencies [de02090]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.8.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.7.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.6.0

## 1.2.21

### Patch Changes

- Updated dependencies [cc7794e]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.7.1

## 1.2.20

### Patch Changes

- Updated dependencies [c98d8b5]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.7.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.6.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.5.0

## 1.2.19

### Patch Changes

- Updated dependencies [7b51d0b]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.6.3
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.4
  - @platforma-open/milaboratories.immune-assay-data.ui@1.4.4

## 1.2.18

### Patch Changes

- Updated dependencies [59c14ff]
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.3
  - @platforma-open/milaboratories.immune-assay-data.ui@1.4.3

## 1.2.17

### Patch Changes

- c903a35: Add MSA
- b85d0b1: Update SDK again
- Updated dependencies [c903a35]
- Updated dependencies [b85d0b1]
- Updated dependencies [f5ad6b1]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.6.2
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.2
  - @platforma-open/milaboratories.immune-assay-data.ui@1.4.2

## 1.2.16

### Patch Changes

- Updated dependencies [f10bacb]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.6.1
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.1
  - @platforma-open/milaboratories.immune-assay-data.ui@1.4.1

## 1.2.15

### Patch Changes

- Updated dependencies [a47580b]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.6.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.5.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.4.0

## 1.2.14

### Patch Changes

- 35cde6e: Show running state for tables and graphs
- Updated dependencies [35cde6e]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.5.1
  - @platforma-open/milaboratories.immune-assay-data.model@1.4.3
  - @platforma-open/milaboratories.immune-assay-data.ui@1.3.4

## 1.2.13

### Patch Changes

- Updated dependencies [b21c35e]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.5.0

## 1.2.12

### Patch Changes

- 651b28b: Block metadata updated.

## 1.2.11

### Patch Changes

- 050153e: Update SDK

## 1.2.10

### Patch Changes

- Updated dependencies [f7fa342]
  - @platforma-open/milaboratories.immune-assay-data.ui@1.3.3

## 1.2.9

### Patch Changes

- Updated dependencies [af2e338]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.4.3

## 1.2.8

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
  - @platforma-open/milaboratories.immune-assay-data.ui@1.3.2
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.4.2

## 1.2.7

### Patch Changes

- Updated dependencies [2183585]
  - @platforma-open/milaboratories.immune-assay-data.model@1.4.1
  - @platforma-open/milaboratories.immune-assay-data.ui@1.3.1
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.4.1

## 1.2.6

### Patch Changes

- Updated dependencies [8e515a8]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.4.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.3.0

## 1.2.5

### Patch Changes

- Updated dependencies [56a1047]
  - @platforma-open/milaboratories.immune-assay-data.ui@1.2.3

## 1.2.4

### Patch Changes

- Updated dependencies [b18f925]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.3.0

## 1.2.3

### Patch Changes

- Updated dependencies [7cc0824]
  - @platforma-open/milaboratories.immune-assay-data.model@1.4.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.2.2

## 1.2.2

### Patch Changes

- Updated dependencies [be23254]
  - @platforma-open/milaboratories.immune-assay-data.model@1.3.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.2.1

## 1.2.1

### Patch Changes

- Updated dependencies [bd219bf]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.2.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.2.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.2.0

## 1.2.0

### Minor Changes

- e2e7ebe: Update dependencies

## 1.1.0

### Minor Changes

- 40fd1d2: Updated matching parameters. Handle empty results (no matching clonotypes). Fixed logic for assay sequence column detection. Allow for assay column selection.

### Patch Changes

- Updated dependencies [40fd1d2]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.1.0
  - @platforma-open/milaboratories.immune-assay-data.model@1.1.0
  - @platforma-open/milaboratories.immune-assay-data.ui@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies [1566e7d]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.0.2

## 1.0.1

### Patch Changes

- 3a3eb0a: Release v1
- Updated dependencies [f59e17e]
  - @platforma-open/milaboratories.immune-assay-data.workflow@1.0.1
  - @platforma-open/milaboratories.immune-assay-data.model@1.0.1
  - @platforma-open/milaboratories.immune-assay-data.ui@1.0.1
