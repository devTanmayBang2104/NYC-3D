import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import validator from 'gltf-validator'

const data = gunzipSync(readFileSync('docs/downloads/Lower-Manhattan.glb.gz'))
const report = await validator.validateBytes(data, {uri:'Lower-Manhattan.glb', maxIssues:20})
assert.equal(report.issues.numErrors, 0, JSON.stringify(report.issues))
const model = JSON.parse(data.toString('utf8', 20, data.readUInt32LE(12)+20))
assert.equal(model.cameras.length, 8)
assert.deepEqual(model.extensions.KHR_materials_variants.variants.map(v => v.name), ['Day','Noon','Night'])
for (const name of ['One World Trade Center','Liberty Island','Statue of Liberty']) {
  assert(model.meshes.some(m => m.name === name), 'Missing mesh '+name)
}
console.log('GLB passed validation with '+report.issues.numWarnings+' warnings.')
