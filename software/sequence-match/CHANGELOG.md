# @platforma-open/milaboratories.immune-assay-data.sequence-match

## 1.1.6

### Patch Changes

- 9561fd3: - Alignment requests memory from the number of target sequences instead of a fixed 64 GiB; the Memory setting, when set, is a minimum
  - Alignment uses 2 CPUs by default and caps MMseqs2's memory below the granted amount
  - File conversion and merge steps request memory from their input size, or 4 GiB, instead of a fixed 8 or 16 GiB
  - The Memory and CPU settings take effect for alignment and sequence match; Memory is a minimum there too
  - When several assay sequences match a clone equally well, the one with the highest identity is chosen, then the highest sequence id, the same way on every run
  - Excel import no longer runs out of memory on wide sheets
  - Sequence Match no longer runs out of memory when short assay sequences match many clones
  - Small bug fixes and improvements

## 1.1.5

### Patch Changes

- a81833a: Release every package through npm trusted publishing (OIDC) so each package's trusted publisher is used before it expires.

## 1.1.4

### Patch Changes

- 52688ec: Offer scFv construct sequences as a match target

  Datasets from scFv clonotyping expose the whole VH-linker-VL construct as a
  single `pl7.app/vdj/scFv-sequence` column alongside the per-chain sequence
  columns. It is now listed in "Sequence column to match", so an assay table
  carrying full construct sequences can be matched directly instead of against a
  single chain. Datasets without such columns are unaffected.

  SDK Update

## 1.1.3

### Patch Changes

- 48ac37e: Upgrade SDK

## 1.1.2

### Patch Changes

- ac20364: Bump everything to fix docker image

## 1.1.1

### Patch Changes

- 2036371: Migrate onto the block-tools structurer (tool-managed layout: oxlint/oxfmt,
  ts-builder, regenerated configs) and bump the SDK to latest (model/ui-vue
  1.79.14, workflow-tengo 6.6.3, tengo-builder 4.0.8). No block behavior change —
  the model was already on BlockModelV3.

## 1.1.0

### Minor Changes

- cd67e1a: Add "Sequence Match" matching mode — a recall-guaranteed, alignment-free match that reports every target containing an assay sequence as an exact substring (the deterministic equivalent of an MMseqs2 id=1/cov=1 search). Implemented in a new `sequence-match` Python software package using polars' Aho-Corasick scan. Exposed via a top-level "Matching mode" control (Alignment vs Sequence Match); Sequence Match hides the MMseqs2-only controls and is gated to same-alphabet assay/target pairs.
