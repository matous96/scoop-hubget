// Writes the latest HubGet release (version, URL, SHA-256 computed by GitHub) into the manifest.
import { readFileSync, writeFileSync } from "node:fs";

const path = "bucket/hubget.json";
const repo = "matous96/HubGet";
const token = process.env.GH_TOKEN;
const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
if (!response.ok) throw new Error(`GitHub: HTTP ${response.status}`);
const release = await response.json();

const version = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
if (!version) throw new Error(`Unexpected version: ${release.tag_name}`);
const file = `HubGet_${version}_x64_en-US.msi`;
const hash = /^sha256:([0-9a-f]{64})$/.exec(release.assets.find((asset) => asset.name === file)?.digest ?? "")?.[1];
if (!hash) throw new Error(`No checksum for ${file}`);

const manifest = JSON.parse(readFileSync(path, "utf8"));
manifest.version = version;
manifest.architecture["64bit"] = { url: `https://github.com/${repo}/releases/download/v${version}/${file}`, hash };
writeFileSync(path, `${JSON.stringify(manifest, null, 4)}\n`);
console.log(`HubGet ${version} ${hash}`);
