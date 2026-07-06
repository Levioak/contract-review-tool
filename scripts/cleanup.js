/**
 * node_modules 清理脚本
 * 移除 node_modules 中构建和运行不需要的文件，减小项目体积
 * 在 postinstall 钩子中自动执行
 */
import { existsSync } from 'fs';
import { readdir, rm } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const removals = [
  // pdfjs-dist：移除浏览器文本提取不需要的部分
  { path: 'node_modules/pdfjs-dist/web', desc: 'pdfjs-dist viewer (not needed)' },
  { path: 'node_modules/pdfjs-dist/legacy', desc: 'pdfjs-dist legacy build (not needed)' },
  { path: 'node_modules/pdfjs-dist/image_decoders', desc: 'pdfjs-dist image decoders (not needed)' },
  { path: 'node_modules/pdfjs-dist/iccs', desc: 'pdfjs-dist ICC profiles (not needed)' },
  { path: 'node_modules/pdfjs-dist/wasm', desc: 'pdfjs-dist WASM filters (not needed)' },
  // @napi-rs/canvas：Node.js 原生绑定，浏览器中不需要
  { path: 'node_modules/@napi-rs/canvas-win32-x64-msvc', desc: '@napi-rs canvas native binary (not needed in browser)' },
];

async function main() {
  let freedBytes = 0;

  for (const item of removals) {
    const fullPath = join(root, item.path);
    if (existsSync(fullPath)) {
      try {
        const stat = await getSize(fullPath);
        await rm(fullPath, { recursive: true, force: true });
        const mb = (stat / 1024 / 1024).toFixed(1);
        freedBytes += stat;
        console.log(`  ✓ Removed ${item.path} (${mb} MB) - ${item.desc}`);
      } catch (err) {
        console.error(`  ✗ Failed to remove ${item.path}: ${err}`);
      }
    }
  }

  const totalMB = (freedBytes / 1024 / 1024).toFixed(1);
  console.log(`\n  Cleanup complete: freed ~${totalMB} MB`);
}

async function getSize(dirPath) {
  let total = 0;
  try {
    const entries = await readdir(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const full = join(dirPath, entry.name);
      if (entry.isDirectory()) {
        total += await getSize(full);
      } else {
        total += (await import('fs')).statSync(full).size;
      }
    }
  } catch {
    // ignore
  }
  return total;
}

main().catch(console.error);
