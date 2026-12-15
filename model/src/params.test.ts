import type { BlockParams } from "@platforma-open/milaboratories.immune-assay-data.kind";
import type { ImportFileHandle, PlRef, SUniversalPColumnId } from "@platforma-sdk/model";
import { createPlDataTableStateV2 } from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import { applyParams, defaultData, defaultSettings, deriveTemplateParams } from "./params";
import type { BlockData } from "./types";

/** Params as the block receives them: they cross a JSON boundary, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const ref = (blockId: string, name: string): PlRef => ({ __isRef: true, blockId, name });

const indexFile = (path: string) =>
  `index://index/${encodeURIComponent(JSON.stringify({ storageId: "library", path }))}` as ImportFileHandle;

const uploadFile = (localPath: string) =>
  `upload://upload/${encodeURIComponent(
    JSON.stringify({
      localPath,
      pathSignature: "c2lnbmF0dXJl",
      sizeBytes: "2048",
      modificationTime: "1764000000000",
    }),
  )}` as ImportFileHandle;

/** An anchored column id, as `getCanonicalOptions` mints it for the target sequence column. */
const TARGET =
  '{"axes":[{"anchor":"main","idx":1}],"domain":{"pl7.app/alphabet":"aminoacid","pl7.app/vdj/feature":"CDR3"},"name":"pl7.app/vdj/sequence"}' as SUniversalPColumnId;

const ASSAY = indexFile("assays/binding.csv");
const OTHER_ASSAY = indexFile("assays/affinity.tsv");
const LOCAL_ASSAY = uploadFile("/home/user/binding.xlsx");

/** A configured block whose assay file sits in a storage, with everything the user and UI write. */
function filled(fileHandle: ImportFileHandle = ASSAY): BlockData {
  return {
    ...defaultData(),
    customBlockLabel: "Binding panel",
    datasetRef: ref("clonotyping", "clonotypes"),
    filterRef: ref("labeling", "subset"),
    targetRef: TARGET,
    targetColumnLabel: "CDR3 aa Heavy",
    fileHandle,
    fileExtension: "csv",
    detectedXsvType: "csv",
    importColumns: [
      { header: "id", type: "String" },
      { header: "sequence", type: "String", sequenceType: "aminoacid" },
      { header: "kd", type: "Double" },
      { header: "target", type: "String" },
    ],
    sequenceColumnHeader: "sequence",
    selectedColumns: ["kd", "target"],
    settings: { coverageThreshold: 0.8, identity: 0.85, similarityType: "sequence-identity" },
    lessSensitive: true,
    maxSeqs: 5000,
    mem: 32,
    cpu: 8,
    fileImportError: undefined,
    tableState: {
      gridState: { sourceId: "assay-matches", columnVisibility: { hiddenColIds: [] } },
      pTableParams: { sorting: [], filters: [] },
    },
    alignmentModel: {
      colorScheme: { type: "chemical-properties" },
      widgets: ["consensus", "seqLogo"],
      alignmentParams: { gpo: 5.5, gpe: 0.1, tgpe: 0.2 },
    },
    lastAppliedModality: "antibody_tcr",
  };
}

/** The same block with a file picked from the local disk, which cannot travel. */
function filledLocal(): BlockData {
  return { ...filled(LOCAL_ASSAY), fileExtension: "xlsx", detectedXsvType: undefined };
}

/** A block whose file failed to parse: the error is data derived from the file, not a param. */
function withFileError(): BlockData {
  return {
    ...filled(),
    importColumns: undefined,
    fileImportError: "Headers in the input file must be unique",
  };
}

/** Exact-match, no-limit, peptide data: the other values each field can take. */
function peptideExact(): BlockData {
  return {
    ...filled(OTHER_ASSAY),
    filterRef: undefined,
    fileExtension: "tsv",
    detectedXsvType: "tsv",
    settings: { coverageThreshold: 1, identity: 1, similarityType: "exact-match" },
    lessSensitive: false,
    maxSeqs: 0,
    lastAppliedModality: "peptide",
  };
}

const DATA: [string, () => BlockData][] = [
  ["defaults", defaultData],
  ["a filled block", () => filled()],
  ["a block with a local file", filledLocal],
  ["a block whose file failed to parse", withFileError],
  ["an exact-match peptide block", peptideExact],
];

const FULL_PARAMS: BlockParams = {
  customBlockLabel: "Affinity panel",
  datasetRef: ref("sc-clonotyping", "clonotypes"),
  filterRef: ref("lead-selection", "picks"),
  targetRef: TARGET,
  targetColumnLabel: "CDR3 aa Light",
  fileHandle: OTHER_ASSAY,
  fileExtension: "tsv",
  sequenceColumnHeader: "seq",
  selectedColumns: ["affinity"],
  settings: { coverageThreshold: 0.9, identity: 0.95, similarityType: "alignment-score" },
  lessSensitive: true,
  maxSeqs: 20000,
  lastAppliedModality: "amplicon",
};

const PARAMS: [string, BlockParams][] = [
  ["empty params", {}],
  ["full params", FULL_PARAMS],
  ["params naming the filled block's own file", deriveTemplateParams(filled())],
  ["params with a local file", { ...FULL_PARAMS, fileHandle: LOCAL_ASSAY }],
  ["params without a file", { ...FULL_PARAMS, fileHandle: undefined, fileExtension: undefined }],
  ["params with column picks but no file", { sequenceColumnHeader: "seq", selectedColumns: ["x"] }],
  ["params with settings only", { settings: FULL_PARAMS.settings, maxSeqs: 0 }],
];

describe("applyParams(data, templateParams(data)) equals data", () => {
  test.each(DATA)("%s", (_name, make) => {
    const data = make();
    expect(applyParams(make(), viaJson(deriveTemplateParams(data)))).toEqual(data);
  });
});

describe("templateParams(applyParams(data, params)) does not depend on data", () => {
  for (const [paramsName, params] of PARAMS) {
    test.each(DATA)(`${paramsName} onto %s`, (_name, make) => {
      const p = viaJson(params);
      expect(viaJson(deriveTemplateParams(applyParams(make(), p)))).toEqual(
        viaJson(deriveTemplateParams(applyParams(defaultData(), p))),
      );
    });
  }
});

describe("a block created from params", () => {
  /** What the data model's `init` built from params before `applyParams` took over. */
  const previousInit = (params?: BlockParams): BlockData => ({
    customBlockLabel: params?.customBlockLabel ?? "",
    datasetRef: params?.datasetRef,
    filterRef: params?.filterRef,
    targetRef: params?.targetRef,
    targetColumnLabel: params?.targetColumnLabel,
    fileHandle: params?.fileHandle,
    fileExtension: params?.fileExtension,
    detectedXsvType: undefined,
    importColumns: undefined,
    sequenceColumnHeader: params?.sequenceColumnHeader,
    selectedColumns: params?.selectedColumns ?? [],
    settings: params?.settings ?? defaultSettings(),
    lessSensitive: params?.lessSensitive ?? false,
    maxSeqs: params?.maxSeqs ?? 10000,
    mem: undefined,
    cpu: undefined,
    fileImportError: undefined,
    tableState: createPlDataTableStateV2(),
    alignmentModel: {},
    lastAppliedModality: params?.lastAppliedModality,
  });

  test("defaults are what init gave without params", () => {
    expect(defaultData()).toEqual(previousInit());
  });

  test.each(PARAMS)("%s give what init gave", (_name, params) => {
    const p = viaJson(params);
    expect(applyParams(defaultData(), p)).toEqual(previousInit(p));
  });
});

describe("applyParams onto a configured block", () => {
  test("writes every field the params carry and keeps resources and view state", () => {
    const data = filled();
    expect(applyParams(data, viaJson(FULL_PARAMS))).toEqual({
      ...FULL_PARAMS,
      importColumns: undefined,
      detectedXsvType: undefined,
      fileImportError: undefined,
      mem: data.mem,
      cpu: data.cpu,
      tableState: data.tableState,
      alignmentModel: data.alignmentModel,
    });
  });

  test("resets the fields the params leave out", () => {
    const result = applyParams(filled(), viaJson({ fileHandle: ASSAY }));
    expect(result.customBlockLabel).toBe("");
    expect(result.datasetRef).toBeUndefined();
    expect(result.filterRef).toBeUndefined();
    expect(result.targetRef).toBeUndefined();
    expect(result.targetColumnLabel).toBeUndefined();
    expect(result.settings).toEqual(defaultSettings());
    expect(result.lessSensitive).toBe(false);
    expect(result.maxSeqs).toBe(10000);
    expect(result.lastAppliedModality).toBeUndefined();
    expect(result.sequenceColumnHeader).toBeUndefined();
    expect(result.selectedColumns).toEqual([]);
  });

  test("keeps what was parsed from the file while the file stays", () => {
    const data = withFileError();
    const result = applyParams(data, viaJson({ ...FULL_PARAMS, fileHandle: ASSAY }));
    expect(result.importColumns).toEqual(data.importColumns);
    expect(result.detectedXsvType).toBe(data.detectedXsvType);
    expect(result.fileImportError).toBe(data.fileImportError);
  });

  test("clears what was parsed from the file when the params bring another file", () => {
    const result = applyParams(withFileError(), viaJson(FULL_PARAMS));
    expect(result.fileHandle).toBe(OTHER_ASSAY);
    expect(result.importColumns).toBeUndefined();
    expect(result.detectedXsvType).toBeUndefined();
    expect(result.fileImportError).toBeUndefined();
  });

  test("keeps a local file and its picks when the params bring no file", () => {
    const data = filledLocal();
    const result = applyParams(data, viaJson({ ...FULL_PARAMS, fileHandle: undefined }));
    expect(result.fileHandle).toBe(LOCAL_ASSAY);
    expect(result.fileExtension).toBe(data.fileExtension);
    expect(result.sequenceColumnHeader).toBe(data.sequenceColumnHeader);
    expect(result.selectedColumns).toEqual(data.selectedColumns);
    expect(result.importColumns).toEqual(data.importColumns);
    expect(result.settings).toEqual(FULL_PARAMS.settings);
  });

  test("replaces a local file when the params bring one", () => {
    const result = applyParams(filledLocal(), viaJson(FULL_PARAMS));
    expect(result.fileHandle).toBe(OTHER_ASSAY);
    expect(result.sequenceColumnHeader).toBe("seq");
    expect(result.importColumns).toBeUndefined();
  });

  test("removes a storage file when the params bring no file", () => {
    const result = applyParams(filled(), viaJson({ ...FULL_PARAMS, fileHandle: undefined }));
    expect(result.fileHandle).toBeUndefined();
    expect(result.importColumns).toBeUndefined();
    expect(result.detectedXsvType).toBeUndefined();
    expect(result.fileImportError).toBeUndefined();
  });
});
