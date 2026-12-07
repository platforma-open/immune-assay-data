import type { BlockParams, Settings } from "@platforma-open/milaboratories.immune-assay-data.kind";
import { createPlDataTableStateV2, isImportFileHandleIndex } from "@platforma-sdk/model";
import type { BlockData } from "./types";

/** How many similar clonotypes MMseqs2 examines per assay sequence until the user says otherwise. */
const DEFAULT_MAX_SEQS = 10000;

export const defaultSettings = (): Settings => ({
  coverageThreshold: 0.95,
  identity: 0.9,
  similarityType: "alignment-score",
});

/** The data of a block nobody has configured yet. */
export function defaultData(): BlockData {
  return {
    customBlockLabel: "",
    datasetRef: undefined,
    filterRef: undefined,
    targetRef: undefined,
    targetColumnLabel: undefined,
    fileHandle: undefined,
    fileExtension: undefined,
    detectedXsvType: undefined,
    importColumns: undefined,
    sequenceColumnHeader: undefined,
    selectedColumns: [],
    settings: defaultSettings(),
    lessSensitive: false,
    maxSeqs: DEFAULT_MAX_SEQS,
    mem: undefined,
    cpu: undefined,
    fileImportError: undefined,
    tableState: createPlDataTableStateV2(),
    alignmentModel: {},
    lastAppliedModality: undefined,
  };
}

/**
 * Projects block data onto the kind's params, for exporting the project as a template — the
 * inverse of {@link applyParams}: exactly the fields `BlockParams` declares.
 *
 * The assay file and everything describing it travel together, or not at all. An `upload://`
 * handle is signed by the desktop that opened the file dialog and resolves nowhere else, so it
 * is dropped — and with it the extension read off its filename and the column picks. Sending
 * them alone would land picks that `setFile` wipes the moment a file is chosen.
 */
export function deriveTemplateParams(data: BlockData): BlockParams {
  const file = shareableFileHandle(data);
  return {
    customBlockLabel: data.customBlockLabel,
    datasetRef: data.datasetRef,
    filterRef: data.filterRef,
    targetRef: data.targetRef,
    targetColumnLabel: data.targetColumnLabel,
    fileHandle: file,
    fileExtension: file === undefined ? undefined : data.fileExtension,
    sequenceColumnHeader: file === undefined ? undefined : data.sequenceColumnHeader,
    selectedColumns: file === undefined ? undefined : data.selectedColumns,
    settings: data.settings,
    lessSensitive: data.lessSensitive,
    maxSeqs: data.maxSeqs,
    lastAppliedModality: data.lastAppliedModality,
  };
}

/**
 * Puts params onto block data — the inverse of {@link deriveTemplateParams}. A block created
 * from params gets them on top of {@link defaultData}; a block reconfigured by them gets them on
 * top of its current data.
 *
 * Every field the params name is written from them; one they leave out takes its default.
 *
 * The assay file group (`fileHandle`, `fileExtension`, `sequenceColumnHeader`,
 * `selectedColumns`) is written as one unit, like the projection reads it. The one exception
 * is a block holding a file that cannot travel (`upload://`) while the params bring no file:
 * the projection could never have described that file, so the params say nothing about it and
 * the block keeps it with its picks. A shareable (`index://`) file is described, so params
 * without a file remove it.
 *
 * What the block parses from the file's bytes (`importColumns`, `detectedXsvType`,
 * `fileImportError`) stays while the file stays the same, and is cleared when the params bring
 * another one, as picking a file in the UI does; the UI parses the new file once its bytes
 * arrive. Resources (`mem`, `cpu`) and view state (`tableState`, `alignmentModel`) are not in
 * the params and are kept.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  return {
    ...data,
    customBlockLabel: params.customBlockLabel ?? "",
    datasetRef: params.datasetRef,
    filterRef: params.filterRef,
    targetRef: params.targetRef,
    targetColumnLabel: params.targetColumnLabel,
    ...applyFileParams(data, params),
    settings: params.settings ?? defaultSettings(),
    lessSensitive: params.lessSensitive ?? false,
    maxSeqs: params.maxSeqs ?? DEFAULT_MAX_SEQS,
    lastAppliedModality: params.lastAppliedModality,
  };
}

// Internals

/** The block's file handle when it can resolve on another machine, else undefined. */
function shareableFileHandle(data: BlockData): BlockData["fileHandle"] {
  const handle = data.fileHandle;
  return handle !== undefined && isImportFileHandleIndex(handle) ? handle : undefined;
}

/**
 * The file group of {@link applyParams}: the fields it writes over `data`, none when the block
 * keeps an unshared file the params do not mention.
 */
function applyFileParams(data: BlockData, params: BlockParams): Partial<BlockData> {
  if (
    params.fileHandle === undefined &&
    data.fileHandle !== undefined &&
    shareableFileHandle(data) === undefined
  )
    return {};
  const sameFile = params.fileHandle === data.fileHandle;
  return {
    fileHandle: params.fileHandle,
    fileExtension: params.fileExtension,
    sequenceColumnHeader: params.sequenceColumnHeader,
    selectedColumns: params.selectedColumns ?? [],
    importColumns: sameFile ? data.importColumns : undefined,
    detectedXsvType: sameFile ? data.detectedXsvType : undefined,
    fileImportError: sameFile ? data.fileImportError : undefined,
  };
}
