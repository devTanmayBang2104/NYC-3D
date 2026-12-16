import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import validator from 'gltf-validator'
import { views } from '../src/poses.js'

const data = gunzipSync(readFileSync('docs/downloads/Lower-Manhattan.glb.gz'))
const report = await validator.validateBytes(data, {uri:'Lower-Manhattan.glb', maxIssues:20})
assert.equal(report.issues.numErrors, 0, JSON.stringify(report.issues))
const model = JSON.parse(data.toString('utf8', 20, data.readUInt32LE(12)+20))
assert.equal(model.cameras.length, 12)
assert.equal(model.cameras.length, views.length)
const parkCameras = ['Central Park','Central Park overhead','Bethesda Terrace','Midtown']
for (const [index,name] of parkCameras.entries()) {
  const id = index + 8
  const camera = model.cameras[id]
  assert.equal(camera.name.replace(/^\d+\s+/, ''), name)
  const node = model.nodes.find(n => n.camera === id)
  assert(node, 'Unattached camera '+name)
  const { x, y, z, bearing, pitch, radius, lens } = views[id]
  const horizontal = radius * Math.cos(pitch)
  const expected = [x-horizontal*Math.sin(bearing), y+radius*Math.sin(pitch), z+horizontal*Math.cos(bearing)]
  assert(expected.every((value,i) => Math.abs(value-node.translation[i]) < .01), 'Camera position differs from viewer for '+name)
  assert(Math.abs(camera.perspective.yfov-2*Math.atan(.483*lens)) < 1e-5)
}
assert.deepEqual(model.extensions.KHR_materials_variants.variants.map(v => v.name), ['Day','Noon','Night'])
for (const name of [
  'One World Trade Center','Liberty Island','Statue of Liberty','Central Park Tower',
  'Central Park terrain','Central Park trees','Central Park waters','Central Park paths and drives',
  'North Meadow ballfields','Central Park Tennis Center','The Metropolitan Museum of Art',
  'Bethesda Terrace and Fountain','Bow Bridge','Belvedere Castle and Vista Rock'
]) {
  const mesh = model.meshes.find(m => m.name === name)
  assert(mesh?.primitives.length, 'Missing mesh '+name)
  for (const primitive of mesh.primitives) {
    const mappings = primitive.extensions.KHR_materials_variants.mappings
    assert.deepEqual(mappings.flatMap(m => m.variants).sort(), [0,1,2], 'Missing light variant on '+name)
    assert.equal(new Set(mappings.map(m => m.material)).size, 3, 'Expected distinct lighting materials on '+name)
  }
}
console.log('GLB passed validation with '+report.issues.numWarnings+' warnings.')
