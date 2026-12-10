import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

// check-page-cache needs a production build first, so it runs separately.
const skip = new Set(['check-page-cache.mjs']);
const checks = readdirSync('scripts').filter(f => /^check-.*\.mjs$/.test(f) && !skip.has(f)).sort();

const failed = checks.filter(f => {
 const r = spawnSync(process.execPath, [`scripts/${f}`], { stdio: 'inherit' });
 console.log(`${r.status === 0 ? 'pass' : 'FAIL'} ${f}`);
 return r.status !== 0;
});

if (failed.length) {
 console.error(`\n${failed.length} check(s) failed: ${failed.join(', ')}`);
 process.exit(1);
}
console.log(`\nAll ${checks.length} checks passed.`);
