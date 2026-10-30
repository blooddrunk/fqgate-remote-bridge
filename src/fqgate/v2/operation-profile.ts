import { BridgeError, ERROR_CODES } from "../../shared/errors.js";

/** Reviewed operation compatibility only; never lifecycle/update authorization. */
export const V2_OPERATION_PROFILES = {
  "2.0.5": {
    version: "2.0.5",
    executableBytes: 53590016,
    executableSha256: "d0a104f6d25b98b971999a585080ccbe0c9bc9470ca86a602d937f6d23816847",
    treeSha256: "9b9eb7f886b9ecb07bff1f1c04ab0ab5851f1182cdf92d01a5e4ea90ac15c99f",
    lookupFingerprint: "3d9ca6c84a7b0cb75c3caae5eaf39cf4bb047a4c40d013202984bcad12b0ebe6",
    qrFingerprint: "1cc165c2086e6eece42f8a79b2ade2d13ffd7bf33edfec21d771e3c76cd87103",
    qrClient: {
      offset: 37707250,
      bytes: 20498,
      sha256: "359e0ab1428081d539a82bb3f740c5100dd3060122c42c5e58c927f90f55f3bc",
    },
    localApiClient: {
      offset: 35975307,
      bytes: 3560,
      sha256: "018d033fbbbcec18beca176edea3aa8fc8cdbb272292bcac4068ee3add4ef55a",
    },
  },
  "2.0.6": {
    version: "2.0.6",
    executableBytes: 58236416,
    executableSha256: "f69ab04f75c6b2b20e1776aad3cec51c0b4df4658aaf46fd05367f4ec857e8eb",
    treeSha256: "e98a9ce676a3f149cd0abee6de3b9248d3f4b601621a282819a466079120fd42",
    lookupFingerprint: "617ac95aa71962842c9b552682e70459f00a5cd61147bb10557b95c7b9092ec6",
    qrFingerprint: "7523bf89456396cdb6be5456692bf945c799dff8c7de434ab080843de1131cb7",
    qrClient: {
      offset: 46434771,
      bytes: 21849,
      sha256: "d488bb353be3ca565bc5d809cb9726d0a512a33caafe180e1f641e4239f0acec",
    },
    localApiClient: {
      offset: 44195775,
      bytes: 3900,
      sha256: "9214dff802e03716afe1c15ca9f646ba61023e15061b48251cfcd8a4c2482a8c",
    },
  },
} as const;

export type V2OperationVersion = keyof typeof V2_OPERATION_PROFILES;
export function v2OperationProfile(version: unknown) {
  if (version !== "2.0.5" && version !== "2.0.6")
    throw new BridgeError(
      ERROR_CODES.FQGATE_INCOMPATIBLE,
      "No reviewed exact v2 operation profile",
    );
  return V2_OPERATION_PROFILES[version];
}
