import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/face", { recursive: true });
for (const ext of [".bin", "-weights_manifest.json"]) {
  const file = "tiny_face_detector_model" + ext;
  copyFileSync(
    "node_modules/@vladmandic/face-api/model/" + file,
    "public/face/" + file,
  );
}
export default { build: { chunkSizeWarningLimit: 1100 } };
