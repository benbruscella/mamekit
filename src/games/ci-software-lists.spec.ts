import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadGameContracts } from './contracts.ts';

// CI checks MAME out sparsely, so a software list an accepted contract's
// medium reads has to be named in every MAME checkout of the workflow. One
// left out is not an error there: the generator reads no list, and the Mark
// III shelved its cartridges on the SG-1000's list, so CI asked the mirror for
// consoles/sg1000/nemesis.zip (#172).
const workflow = readFileSync(join(import.meta.dirname, '../../.github/workflows/ci.yml'), 'utf8');
const checkouts = [...workflow.matchAll(/sparse-checkout: \|\n((?:\s+\S+\n)+)/g)]
  .map(match => new Set(match[1]!.split('\n').map(line => line.trim()).filter(Boolean)));
assert.ok(checkouts.length > 0, 'the workflow checks MAME out sparsely');
const lists = new Set((await loadGameContracts())
  .flatMap(contract => contract.media ?? [])
  .flatMap(medium => medium.status === 'accepted' ? medium.softwareLists ?? [] : []));
for (const [index, paths] of checkouts.entries()) {
  for (const list of lists) {
    assert.ok(paths.has(`hash/${list}.xml`), `MAME checkout ${index + 1} in ci.yml lacks hash/${list}.xml`);
  }
}
console.log(`ci-software-lists.spec: ${lists.size} software lists in all ${checkouts.length} MAME checkouts`);
