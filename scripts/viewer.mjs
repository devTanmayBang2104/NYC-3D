import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const text = file => readFileSync(file, 'utf8')
const template = text('src/layout.html')
const marks = JSON.parse(text('src/marks.json'))
const north = JSON.parse(text('src/north.json'))
const options = { bundle: true, write: false, minify: true, target: 'es2020', legalComments: 'inline' }
const bundle = async name => (await build({...options, entryPoints: ['src/'+name]}))
  .outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const app = await bundle('app.js')
const download = await bundle('site-download.js')
const licenses = ['three', 'earcut', 'fflate'].map(name => text('node_modules/'+name+'/LICENSE')).join('\n')

function page(offline) {
  const image = key => {
    const file = 'images/'+key+'.webp'
    const bytes = readFileSync('docs/'+file)
    return offline ? 'data:image/webp;base64,'+bytes.toString('base64') : './'+file
  }
  const periods = [0, 1, 2]
  const island = ['isle', 'statue', 'skyline', 'mobile-isle', 'mobile-statue', 'mobile-skyline']
    .map(name => periods.map(i => image(name+i)))
  const frames = ['travel-wide', 'travel-tall'].map(folder => periods.map(period =>
    marks.map((_, i) => image(folder+'/'+String(period*marks.length+i).padStart(3,'0')))))
  // Each sequence ends with a close-up of Bethesda Terrace off the flight path.
  const parkFrames = ['park-wide', 'park-tall'].map(folder => periods.map(period =>
    Array.from({length:north.length+1}, (_, i) => image(folder+'/'+String(period*(north.length+1)+i).padStart(3,'0')))))
  let html = template
  for (const i of periods) html = html.replace('__POSTER'+i+'__', () => image('poster'+i))
  html = html.replace('__LIBERTY_POSTERS__', () => JSON.stringify(island))
    .replace('__JOURNEY__', () => JSON.stringify({marks, frames, north, parkFrames}))
    .replace('__APP__', () => '/*\n'+licenses+'\n*/\n'+app)
  if (!offline) {
    html = html.replace('href="Lower-Manhattan.html"', 'href="./downloads/Lower-Manhattan.html"')
      .replace('href="Lower-Manhattan.glb"', 'href="./downloads/Lower-Manhattan.glb.gz"')
      .replace('</head>', '<meta name="description" content="Scroll from Central Park through Midtown and Lower Manhattan to Liberty Island in one interactive 3D scene. Explore by day, at noon or at night."></head>')
      .replace('</body>', () => '<script>'+download+'</script></body>')
  }
  return html
}
mkdirSync('docs/downloads', {recursive:true})
writeFileSync('docs/index.html', page(false))
writeFileSync('docs/downloads/Lower-Manhattan.html', page(true))
console.log('Built web viewer and standalone HTML.')
