import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

mkdirSync('output', {recursive: true})
mkdirSync('docs/downloads', {recursive: true})
await import('../src/glb.mjs')
const data = readFileSync('output/Lower-Manhattan.glb')
writeFileSync('docs/downloads/Lower-Manhattan.glb.gz', gzipSync(data, {level: 6}))
