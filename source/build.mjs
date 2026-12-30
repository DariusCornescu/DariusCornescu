// node source/build.mjs ../darius-site [--avatar=path/to/avatar.png]
// Only the optional PNG export needs sharp, supplied by the site's dependencies.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const [, , checkout, ...options] = process.argv
if (!checkout) throw new Error('Supply the path to the darius-site checkout')
const site = resolve(checkout)
const assets = new URL('../assets/', import.meta.url)
const original = readFileSync(new URL('profile-card-2026-10.svg', assets), 'utf8')
const icon = readFileSync(join(site, 'src/app/icon.svg'), 'utf8')
const mark = icon.match(/<path[^>]+>/g).slice(1).join('')
const clouds = readFileSync(join(site, 'public/home/dusk-sky.webp'))
const wallpaper = `data:image/webp;base64,${clouds.toString('base64')}`

const avatar = options.find(arg => arg.startsWith('--avatar='))?.slice('--avatar='.length)
if (avatar) {
  // Leave the corners of the square icon outside GitHub's circular crop.
  const sharp = createRequire(join(site, 'package.json'))('sharp')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 88 88">
    <rect x="-12" y="-12" width="88" height="88" fill="#131b20"/>${mark}</svg>`
  await sharp(Buffer.from(svg)).resize(880, 880).png().toFile(avatar)
}

// Keep the original portrait's character grid. Tint the highlights to match the sky.
const lines = [...original.matchAll(/<text [^>]+xml:space="preserve">([^<]+)<\/text>/g)]
if (!lines.length) throw new Error('Missing ASCII portrait')
const tones = { '.': '#9caec0', ',': '#98afc4', ':': '#9cb4c7', ';': '#c2d5dc',
  '!': '#f8dec7', '+': '#ffe5cf', '*': '#fff1d9', '%': '#fff1d9', '$': '#fff8ec' }
const portrait = lines.map(([, line], index) => {
  const chars = line.trimEnd().replace(/(\S)\1*/g, run =>
    `<tspan fill="${tones[run[0]]}">${run}</tspan>`)
  return `<text x="35" y="${(112 + index * 4.8).toFixed(1)}" xml:space="preserve">${chars}</text>`
}).join('\n')

const fg = '#f3efe5'
const muted = '#c6d1d5'
const accent = '#ff946b'
const green = '#a4ecc5'
const focus = 'LLM agents &amp; RAG · Computer vision'
const interests = 'Health tech · Sprinting · Philosophy · Tools'
const mono = "Consolas, 'SFMono-Regular', 'Liberation Mono', Menlo, monospace"

// Each palette holds its gradient stops followed by the text color.
const stackColors = {
  gold: ['#654914', '#43212b', '#ffe49a'],
  blue: ['#16507c', '#212352', '#bce3ff'],
  violet: ['#63316b', '#2a225b', '#ebceff'],
  mint: ['#07594a', '#0d2f3f', '#a1f7e1'],
  coral: ['#74351f', '#451e39', '#ffc3a8'],
  iris: ['#304e71', '#352651', '#d0dcff'],
  silver: ['#485562', '#202430', '#f5f7fa'],
  cyan: ['#07556b', '#112d56', '#a6ecff'],
}
const technologies = [
  ['Python', 'gold'], ['TypeScript', 'blue'], ['Kotlin', 'violet'], ['FastAPI', 'mint'],
  ['PyTorch', 'coral'], ['PostgreSQL', 'iris'], ['Next.js', 'silver'], ['Docker', 'cyan'],
]

const labelHeight = lines => 30 + (lines.length - 1) * 17

function label(id, lines, palette, width, size, slope = .3) {
  const foreground = palette.at(-1)
  const stops = palette.slice(0, -1)
  const gradient = stops.map((color, i) =>
    `<stop offset="${i / (stops.length - 1)}" stop-color="${color}"/>`)
  const baseline = 15 + Math.round(size / 3)
  const content = lines.map((line, i) => text(width / 2, baseline + i * 17, size, foreground, line))
  return `<defs>
      <linearGradient id="label-${id}" x1="0" y1="${0.5 - slope}" x2="1" y2="${0.5 + slope}">
        ${gradient.join('\n        ')}
      </linearGradient>
    </defs>
    <rect width="${width}" height="${labelHeight(lines)}" rx="6" fill="url(#label-${id})"/>
    <g text-anchor="middle">${content.join('')}</g>`
}

function stack(x, y) {
  const widths = [92, 123, 92, 92]
  return technologies.map(([name, color], index) => {
    const column = index % widths.length
    const left = widths.slice(0, column).reduce((sum, width) => sum + width + 8, x)
    const top = y + Math.floor(index / widths.length) * 37
    return `<g transform="translate(${left} ${top})">${label(index, [name], stackColors[color], widths[column], 17)}</g>`
  }).join('\n  ')
}

function text(x, y, size, color, value, weight = 400) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}">${value}</text>`
}

function header(width) {
  return `<path d="M0 50h${width}" stroke="#e6f4f9" stroke-opacity=".16"/>
  <circle cx="26" cy="25" r="5.5" fill="#ff786b"/>
  <circle cx="45" cy="25" r="5.5" fill="#efb953"/>
  <circle cx="64" cy="25" r="5.5" fill="#79ca8d"/>
  ${text(91, 30, 15, '#c8d6de', 'darius@portfolio: ~')}
  <g transform="translate(${width - 48} 11) scale(.43)">${mark}</g>`
}

function face(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale}) translate(-170 -265)"
    font-family="'Courier New', 'Liberation Mono', monospace" font-size="5.5" letter-spacing=".1">
  ${portrait}
  </g>`
}

function prompt(x, y) {
  return `<g transform="translate(${x} ${y})" fill="${green}">
    <text font-size="18" textLength="227" lengthAdjust="spacingAndGlyphs">$ let's build something</text>
    <rect class="cursor" x="238" y="-14" width="10" height="18"/>
  </g>`
}

function desktop() {
  return `<path d="M319 82V442" stroke="#e6f4f9" stroke-opacity=".19"/>
  ${face(160, 265, 1.05)}
  ${text(354, 102, 18, green, '$ whoami')}
  ${text(352, 150, 38, fg, 'Darius Cornescu', 700)}
  ${text(354, 182, 17, muted, 'AI engineer · Agentic systems &amp; RAG · Romania')}
  ${text(354, 230, 17, accent, 'Focus', 700)}
  ${text(470, 230, 17, fg, focus)}
  ${text(470, 255, 17, fg, 'Building useful software')}
  ${text(354, 299, 17, accent, 'Stack', 700)}
  ${stack(470, 278)}
  ${text(354, 386, 17, accent, 'Interests', 700)}
  ${text(470, 386, 17, fg, interests)}
  ${prompt(354, 434)}`
}

function mobile() {
  return `${face(99, 180, .66)}
  ${text(204, 107, 19, green, '$ whoami')}
  ${text(202, 149, 35, fg, 'Darius', 700)}
  ${text(202, 185, 35, fg, 'Cornescu', 700)}
  ${text(204, 221, 18, muted, 'AI engineer · Romania')}
  ${text(204, 247, 18, muted, 'Agentic systems &amp; RAG')}
  <path d="M26 303H454" stroke="#e6f4f9" stroke-opacity=".2"/>
  ${text(26, 344, 19, accent, 'Focus', 700)}
  ${text(26, 374, 17, fg, focus)}
  ${text(26, 401, 17, fg, 'Building useful software')}
  ${text(26, 446, 19, accent, 'Stack', 700)}
  ${stack(26, 461)}
  ${text(26, 570, 19, accent, 'Interests', 700)}
  ${text(26, 600, 16.1, fg, interests)}
  ${prompt(26, 646)}`
}

function gradient(id, direction, stops) {
  return `<linearGradient id="${id}" ${direction}>${stops.map(([offset, opacity]) =>
    `<stop offset="${offset}" stop-color="#0a1620" stop-opacity="${opacity}"/>`).join('')}</linearGradient>`
}

function card(phone) {
  const width = phone ? 480 : 960
  const height = phone ? 742 : 536
  const bounds = `width="${width}" height="${height}"`
  const shade = phone
    ? [[0, .5], [.25, .78], [.83, .77], [1, .44]]
    : [[0, .27], [.12, .8], [.23, .81], [.36, .72], [.72, .58], [.90, .57], [1, .14]]
  const sky = `<defs>
    ${gradient('shade', 'x2="1" y2="0"', shade)}
    ${gradient('depth', 'x2="0" y2="1"', [[0, .3], [.54, .49], [.74, .47], [.85, .18], [1, .04]])}
    <linearGradient id="fade" x2="0" y2="1">
      <stop offset=".73" stop-color="white"/>
      <stop offset=".845" stop-color="#c1c1c1"/>
      <stop offset="1" stop-color="#161616"/>
    </linearGradient>
    <mask id="soft"><rect ${bounds} fill="url(#fade)"/></mask>
  </defs>
  <rect ${bounds} fill="url(#shade)" mask="url(#soft)"/>
  <rect ${bounds} fill="url(#depth)"/>
  <rect width="${width}" height="50" fill="#0e1921" opacity=".68"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ${bounds} viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Darius Cornescu — AI engineer in Romania</title>
  <desc id="desc">Terminal with an ASCII portrait. Focus: ${focus}. Stack: ${technologies.map(([name]) => name).join(', ')}. Interests: ${interests}.</desc>
  <style>
    text { text-rendering: geometricPrecision }
    @keyframes blink { 50% { opacity: 0 } }
    @media (prefers-reduced-motion: no-preference) { .cursor { animation: blink 1.2s steps(1) infinite } }
  </style>
  <clipPath id="window"><rect ${bounds} rx="20"/></clipPath>
  <g clip-path="url(#window)">
    <rect ${bounds} fill="#131b20"/>
    <image ${bounds} preserveAspectRatio="xMidYMid slice" xlink:href="${wallpaper}"/>
    <g font-family="${mono}">
      ${sky}
      ${header(width)}
      ${phone ? mobile() : desktop()}
    </g>
    <rect ${bounds} rx="20" fill="none" stroke="#deedff" stroke-opacity=".29" stroke-width="2"/>
  </g>
</svg>\n`
}

writeFileSync(new URL('terminal.svg', assets), card(false))
writeFileSync(new URL('terminal-mobile.svg', assets), card(true))

// All project links share a neutral gradient, separate from the stack colors.
const projectPalette = ['#484848', '#383838', '#2b2b2b', '#f5f5f5']
const projects = [
  ['dermalens', ['DermaLens']],
  ['intent', ['Intent', 'Qualification']],
  ['crux', ['Crux']],
  ['flick', ['Flick']],
  ['mimesiss', ['Mimesiss']],
  ['house-price', ['House Price', 'Prediction']],
]
for (const [id, lines] of projects) {
  const width = 108
  const height = labelHeight(lines)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="-apple-system, 'Segoe UI', system-ui, sans-serif" role="img">
  <title>${lines.join(' ')}</title>
  <style>text { font-weight: 600 }</style>
  ${label(id, lines, projectPalette, width, 14, .08)}
</svg>\n`
  writeFileSync(new URL(`project-${id}.svg`, assets), svg)
}
