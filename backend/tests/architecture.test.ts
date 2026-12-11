import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatClock } from '../../frontend/src/shared/utils/formatters.ts';
import { subjectFullName } from '../../frontend/src/shared/constants/subjects.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');

function collectTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function extractImports(filePath: string): string[] {
  const src = fs.readFileSync(filePath, 'utf8');
  const matches = src.matchAll(/(?:import|export)\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]/g);
  return Array.from(matches, (m) => m[1]);
}

describe('Frontend/Backend Separation & Feature-Based Module Boundary Rules', () => {
  it('frontend/src never imports from backend/ and backend/src never imports from frontend/ or vite', () => {
    const frontendFiles = collectTsFiles(path.join(repoRoot, 'frontend', 'src'));
    const backendFiles = collectTsFiles(path.join(repoRoot, 'backend', 'src'));

    assert.ok(frontendFiles.length > 0);
    assert.ok(backendFiles.length > 0);

    for (const file of frontendFiles) {
      for (const spec of extractImports(file)) {
        assert.equal(
          spec.includes('/backend/') || spec.startsWith('backend/'),
          false,
          `Pelanggaran pemisahan di ${file}: frontend tidak boleh mengimpor backend (${spec})`
        );
      }
    }

    for (const file of backendFiles) {
      for (const spec of extractImports(file)) {
        assert.equal(
          spec === 'vite' || spec.includes('/frontend/') || spec.startsWith('frontend/'),
          false,
          `Pelanggaran pemisahan di ${file}: backend tidak boleh mengimpor frontend/vite (${spec})`
        );
      }
    }
  });

  it('frontend/src/shared never imports from features/ or app/', () => {
    const sharedFiles = collectTsFiles(path.join(repoRoot, 'frontend', 'src', 'shared'));
    assert.ok(sharedFiles.length > 0);
    for (const file of sharedFiles) {
      for (const spec of extractImports(file)) {
        assert.equal(
          spec.includes('/features/') || spec.includes('/app/'),
          false,
          `Pelanggaran boundary di ${file}: frontend shared tidak boleh mengimpor ${spec}`
        );
      }
    }
  });

  it('backend/src/shared never imports from modules/', () => {
    const sharedFiles = collectTsFiles(path.join(repoRoot, 'backend', 'src', 'shared'));
    assert.ok(sharedFiles.length > 0);
    for (const file of sharedFiles) {
      for (const spec of extractImports(file)) {
        assert.equal(
          spec.includes('/modules/'),
          false,
          `Pelanggaran boundary di ${file}: backend shared tidak boleh mengimpor ${spec}`
        );
      }
    }
  });

  it('backend modules only import other modules through their public index.js', () => {
    const modulesRoot = path.join(repoRoot, 'backend', 'src', 'modules');
    const moduleNames = fs
      .readdirSync(modulesRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    for (const mod of moduleNames) {
      const modDir = path.join(modulesRoot, mod);
      assert.ok(
        fs.existsSync(path.join(modDir, 'index.ts')),
        `Modul backend ${mod} wajib memiliki public interface index.ts`
      );
      for (const file of collectTsFiles(modDir)) {
        for (const spec of extractImports(file)) {
          const crossMatch = spec.match(/^\.\.\/([a-z]+)\/(.+)$/);
          if (crossMatch && crossMatch[1] !== mod && moduleNames.includes(crossMatch[1])) {
            assert.equal(
              crossMatch[2],
              'index.js',
              `Pelanggaran boundary di ${file}: impor lintas modul harus lewat index.js, bukan ${spec}`
            );
          }
        }
      }
    }
  });

  it('frontend features only import other features through their public index', () => {
    const featuresRoot = path.join(repoRoot, 'frontend', 'src', 'features');
    const featureNames = fs
      .readdirSync(featuresRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    for (const feat of featureNames) {
      const featDir = path.join(featuresRoot, feat);
      assert.ok(
        fs.existsSync(path.join(featDir, 'index.ts')),
        `Fitur frontend ${feat} wajib memiliki public interface index.ts`
      );
      for (const file of collectTsFiles(featDir)) {
        for (const spec of extractImports(file)) {
          const crossMatch = spec.match(/^\.\.\/\.\.\/([a-z]+)(?:\/(.+))?$/);
          if (crossMatch && crossMatch[1] !== feat && featureNames.includes(crossMatch[1])) {
            assert.ok(
              !crossMatch[2] || crossMatch[2] === 'index' || crossMatch[2] === 'index.ts',
              `Pelanggaran boundary di ${file}: impor lintas fitur harus lewat public interface, bukan ${spec}`
            );
          }
        }
      }
    }
  });

  it('shared frontend utilities format clock and subject labels accurately', () => {
    assert.equal(formatClock(6000), '01:40:00');
    assert.equal(formatClock(65), '00:01:05');
    assert.equal(formatClock(-5), '00:00:00');
    assert.equal(subjectFullName('TWK'), 'Tes Wawasan Kebangsaan');
    assert.equal(subjectFullName('TIU'), 'Tes Intelegensi Umum');
    assert.equal(subjectFullName('TKP'), 'Tes Karakteristik Pribadi');
  });
});
