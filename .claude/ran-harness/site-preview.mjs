#!/usr/bin/env node
// site-preview v1.1.1
//
// Shipped by ran-harness /setup. DO NOT EDIT this copy: /setup re-stamps it. The master lives in
// ran-codes/ran-harness at .claude/skills/setup/assets/site-preview.mjs; the rules behind it are
// in that repo's docs/site-preview.md.
//
//   just preview-quarto [site]          the commands people and agents run,
//   just preview-docusaurus [site]      one per kind of site
//   node site-preview.mjs [site] [--type <quarto|docusaurus>] [--root <repo>] [-- <extra launcher flags>]
//
// Starts the live preview of one Docusaurus or Quarto site and prints one sentinel line once the
// site answers:
//
//   PREVIEW_READY http://127.0.0.1:<port>/<path>
//
// The sites are declared in site-preview.json beside this file. Four rules:
//
//   PORT    The worktree's folder path (plus the site name) hashes to a home port in 4000-4999,
//           so the same worktree gets the same URL on every run. A busy home port steps up to
//           the next free one. Nobody scans ports or guesses.
//   REUSE   The live URL is saved under .preview/ beside this file (git-ignored). A second run
//           in the same worktree prints that URL and exits when it still answers, so one
//           worktree never holds two servers for one site. To restart, stop the old server.
//   NO FULL RENDER   Quarto starts with `--render none`; pages render as they are visited.
//           Docusaurus has no such mode: its dev server always builds the site at start.
//   BORROWED PAGES   Quarto only. A new worktree has no built pages (the output folder and
//           .quarto/ are git-ignored), so Quarto would render the whole site before the first
//           preview. The script copies both folders from the main checkout first, once, when
//           the worktree's are missing or empty. With nothing to borrow it says, before
//           starting, that the first preview renders the whole site.
//
// No dependencies beyond Node itself.

import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const VERSION = '1.1.1'
export const CONFIG_NAME = 'site-preview.json'
export const STATE_DIR = '.preview'
export const HOST = '127.0.0.1'
export const PORT_BASE = 4000
export const PORT_SPAN = 1000
export const SENTINEL = 'PREVIEW_READY'
export const TYPES = ['docusaurus', 'quarto']
// The recipe that previews each kind of site. `just preview` is left to the repo.
export const recipeFor = (type) => `preview-${type}`
export const QUARTO_STATE_DIR = '.quarto'
export const QUARTO_DEFAULT_OUTPUT = '_site'
const FIELDS = ['type', 'dir', 'pre', 'run', 'path']
const SITE_NAME = /^[A-Za-z0-9][A-Za-z0-9_-]*$/

// ---------------------------------------------------------------------------------------------
// Pure rules, pinned by site-preview.test.mjs.

// One spelling per folder, so the hash does not move with how the path was typed. Windows paths
// are case-insensitive and arrive with either slash.
export function normPath(p, platform = process.platform) {
  const s = String(p).replace(/\\/g, '/').replace(/\/+$/, '')
  return platform === 'win32' ? s.toLowerCase() : s
}

// The home port: same worktree and site, same port, every run and every machine session.
export function homePort(root, site, platform = process.platform) {
  const h = createHash('sha256').update(`${normPath(root, platform)}|${site}`).digest()
  return PORT_BASE + (h.readUInt32BE(0) % PORT_SPAN)
}

// The ports to try, in order: the home port, then up, wrapping inside the range.
export function portOrder(home) {
  return Array.from({ length: PORT_SPAN }, (_, i) => PORT_BASE + ((home - PORT_BASE + i) % PORT_SPAN))
}

// site-preview.json → `{ sites, errors }`. Every problem is named, so the fix is one read away.
export function validateConfig(config) {
  const errors = []
  if (!config || typeof config !== 'object' || Array.isArray(config)) return { sites: {}, errors: ['the file must be a JSON object'] }
  const sites = config.sites
  if (!sites || typeof sites !== 'object' || Array.isArray(sites)) return { sites: {}, errors: ['"sites" must be an object, one entry per site ({} declares no sites)'] }
  for (const [name, s] of Object.entries(sites)) {
    const at = `sites.${name}`
    if (!SITE_NAME.test(name)) errors.push(`${at}: a site name is letters, digits, "-" and "_"`)
    if (!s || typeof s !== 'object' || Array.isArray(s)) {
      errors.push(`${at}: must be an object`)
      continue
    }
    for (const k of Object.keys(s)) if (!FIELDS.includes(k)) errors.push(`${at}.${k}: unknown field (known: ${FIELDS.join(', ')})`)
    if (!TYPES.includes(s.type)) errors.push(`${at}.type: must be "docusaurus" or "quarto"`)
    if (typeof s.dir !== 'string' || !s.dir) errors.push(`${at}.dir: the site folder, relative to the repo root ("." for the root)`)
    else if (isAbsolute(s.dir) || normPath(s.dir, 'linux').split('/').includes('..')) errors.push(`${at}.dir: must stay inside the repo`)
    if (s.pre !== undefined && !(Array.isArray(s.pre) && s.pre.every((c) => typeof c === 'string' && c))) errors.push(`${at}.pre: must be a list of commands`)
    if (s.run !== undefined && (typeof s.run !== 'string' || !s.run.trim())) errors.push(`${at}.run: must be a command`)
    if (s.path !== undefined && (typeof s.path !== 'string' || !s.path.startsWith('/'))) errors.push(`${at}.path: must start with "/"`)
  }
  return { sites, errors }
}

// Which site a run means. `type` is the recipe that was run: only sites of that kind count.
// The error is guidance: what is wrong, the choices, the exact command.
export function pickSite(sites, name, type = null) {
  const line = (n) => `  just ${recipeFor(sites[n].type)} ${n}`
  const all = Object.keys(sites)
  const names = type ? all.filter((n) => sites[n].type === type) : all
  const list = names.map(line).join('\n')
  const kind = type ? `${type} ` : ''
  if (!all.length) return { error: 'This repo declares no sites, so there is nothing to preview.' }
  const noneOfKind = `This repo declares no ${kind}sites. Its sites:\n${all.map(line).join('\n')}`
  if (name !== undefined && name !== null) {
    if (names.includes(name)) return { name, site: sites[name] }
    if (all.includes(name)) return { error: `"${name}" is a ${sites[name].type} site. Run:\n${line(name)}` }
    if (!names.length) return { error: noneOfKind }
    return { error: `No ${kind}site named "${name}". Pick one:\n${list}` }
  }
  if (!names.length) return { error: noneOfKind }
  if (names.length === 1) return { name: names[0], site: sites[names[0]] }
  return { error: `This repo has ${names.length} ${kind}sites and none was named. Pick one:\n${list}` }
}

// The launcher, before the flags this script adds. `run` in the config replaces it whole.
export function baseCommand(site, hasFile = () => false) {
  if (site.run) return site.run.trim()
  if (site.type === 'quarto') return 'quarto preview'
  if (hasFile('pnpm-lock.yaml')) return 'pnpm exec docusaurus start'
  if (hasFile('yarn.lock')) return 'yarn docusaurus start'
  return 'npx docusaurus start'
}

// Always appended, to the default launcher and to a `run` override alike: the port and host this
// script probed, no browser, and for Quarto no render before the server starts.
export function launchFlags(type, port) {
  return type === 'quarto'
    ? `--port ${port} --host ${HOST} --no-browser --render none`
    : `--port ${port} --host ${HOST} --no-open`
}

export function startCommand(site, port, hasFile, extra = []) {
  return [baseCommand(site, hasFile), launchFlags(site.type, port), ...extra].join(' ')
}

export function siteUrl(port, path = '/') {
  return `http://${HOST}:${port}${path}`
}

export function parseArgs(argv) {
  const out = { site: undefined, type: null, root: null, extra: [], help: false, error: null }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--') {
      out.extra = argv.slice(i + 1)
      break
    }
    if (a === '--help' || a === '-h') out.help = true
    else if (a === '--root') out.root = argv[++i] ?? null
    else if (a === '--type') {
      out.type = argv[++i] ?? null
      if (!TYPES.includes(out.type)) out.error = `--type must be one of: ${TYPES.join(', ')}`
    }
    else if (a.startsWith('-')) out.error = `unknown option ${a} (launcher flags go after "--")`
    else if (out.site === undefined) out.site = a
    else out.error = `one site per run, got "${out.site}" and "${a}"`
  }
  return out
}

// `_quarto.yml` → the folder Quarto writes the site to, relative to the project. `_site` unless
// `project: output-dir:` says otherwise. null when that folder would sit outside the project:
// nothing outside the site folder is ever copied into.
export function quartoOutputDir(text) {
  const lines = String(text || '').split(/\r?\n/)
  const i = lines.findIndex((l) => /^project\s*:/.test(l))
  let dir = QUARTO_DEFAULT_OUTPUT
  if (i >= 0) {
    for (const l of lines.slice(i + 1)) {
      if (/^\S/.test(l) && !l.startsWith('#')) break
      const m = /^\s+output-dir\s*:\s*(.+?)\s*(?:#.*)?$/.exec(l)
      if (m) {
        dir = m[1].replace(/^["']|["']$/g, '')
        break
      }
    }
  }
  const parts = normPath(dir, 'linux').split('/')
  if (!dir || isAbsolute(dir) || /^[A-Za-z]:/.test(dir) || parts.includes('..')) return null
  return parts.filter((x) => x && x !== '.').join('/') || null
}

// `git worktree list --porcelain` → the main checkout: git always lists it first.
export function mainCheckout(porcelain) {
  const m = /^worktree (.+)$/m.exec(String(porcelain || ''))
  return m ? m[1].trim() : null
}

// ---------------------------------------------------------------------------------------------
// I/O.

const say = (line) => process.stderr.write(`site-preview: ${line}\n`)

function stop(message, code = 1) {
  process.stderr.write(`${message}\n`)
  process.exit(code)
}

export function isFree(port) {
  return new Promise((done) => {
    const probe = createServer()
    probe.once('error', () => done(false))
    probe.once('listening', () => probe.close(() => done(true)))
    probe.listen(port, HOST)
  })
}

export async function freePort(home) {
  for (const port of portOrder(home)) if (await isFree(port)) return port
  return null
}

// The HTTP status at `url`, or null when nothing answers in time.
export async function statusOf(url, ms = 2000) {
  try {
    const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(ms) })
    return r.status
  } catch {
    return null
  }
}

const served = (status) => status !== null && status >= 200 && status < 400

function readJson(path) {
  try {
    return { value: JSON.parse(readFileSync(path, 'utf8')), error: null }
  } catch (e) {
    return { value: null, error: e.code === 'ENOENT' ? 'missing' : e.message }
  }
}

function killTree(child) {
  if (!child || child.exitCode !== null) return
  if (process.platform === 'win32') {
    // The launcher runs under a shell, so the server is a grandchild: /T takes the whole tree.
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true })
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM')
    } catch {
      child.kill('SIGTERM')
    }
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function hasEntries(dir) {
  try {
    return readdirSync(dir).length > 0
  } catch {
    return false
  }
}

// How many pages a full render would take: the .qmd files under the site, skipping the folders
// Quarto itself skips (a leading "_" or ".") and node_modules. A rough count, for the warning.
export function countPages(dir, depth = 0) {
  let n = 0
  let entries = []
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return 0
  }
  for (const e of entries) {
    if (e.name.startsWith('_') || e.name.startsWith('.') || e.name === 'node_modules') continue
    if (e.isDirectory()) n += depth < 12 ? countPages(join(dir, e.name), depth + 1) : 0
    else if (e.name.endsWith('.qmd')) n++
  }
  return n
}

// Quarto's built pages, borrowed from the main checkout. Each of the two folders is copied only
// when this worktree's is missing or empty and the main checkout's is not; a folder this worktree
// already has is never touched, so its own renders are never overwritten.
//
// Two rules make the copy count, both found on a real 69-page site (PR #340, Test B):
//   - Every copied file is stamped with the current time. Quarto calls a page built only when
//     its record under .quarto/ is newer than the page's source, and a copy made by Node keeps
//     the source file's old time on Windows. A new worktree's sources are minutes old, so an
//     unstamped copy reads as stale everywhere: Quarto empties the output folder and renders
//     the whole site, which is the pass the copy exists to avoid.
//   - .quarto/preview/ is never copied. Its lock file names the process of the main checkout's
//     preview, and Quarto terminates that process when it starts.
//   → { copied: [folder], built: does this worktree now have built pages, outputDir }
export const QUARTO_LOCK_DIR = 'preview'

// Sets every file under `dir` to one modified time. Folders are left alone: Quarto compares files.
export function stampTree(dir, when = new Date(), depth = 0) {
  let entries = []
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entries) {
    const p = join(dir, e.name)
    if (e.isDirectory()) {
      if (depth < 40) stampTree(p, when, depth + 1)
    } else if (e.isFile()) {
      try {
        utimesSync(p, when, when)
      } catch {
        // a file that cannot be stamped is only re-rendered: never a reason to stop the preview
      }
    }
  }
}
export function borrowQuartoCache(siteDir, mainSiteDir) {
  let yml = ''
  for (const f of ['_quarto.yml', '_quarto.yaml']) {
    try {
      yml = readFileSync(join(siteDir, f), 'utf8')
      break
    } catch {
      // the other spelling, or no config: the default output folder
    }
  }
  const outputDir = quartoOutputDir(yml)
  const copied = []
  if (!outputDir) return { copied, built: true, outputDir }
  const sameFolder = mainSiteDir && normPath(resolve(mainSiteDir)) === normPath(resolve(siteDir))
  if (mainSiteDir && !sameFolder) {
    for (const folder of [outputDir, QUARTO_STATE_DIR]) {
      const from = join(mainSiteDir, folder)
      const to = join(siteDir, folder)
      if (hasEntries(to) || !hasEntries(from)) continue
      const lock = folder === QUARTO_STATE_DIR ? normPath(resolve(from, QUARTO_LOCK_DIR)) : null
      cpSync(from, to, { recursive: true, filter: (src) => normPath(resolve(src)) !== lock })
      stampTree(to)
      copied.push(folder)
    }
  }
  return { copied, built: hasEntries(join(siteDir, outputDir)), outputDir }
}

async function main(argv) {
  const args = parseArgs(argv)
  if (args.help) {
    process.stdout.write(`site-preview v${VERSION}\n\n  just preview-quarto [site]\n  just preview-docusaurus [site]\n\nStarts the site's live preview on this worktree's own port and prints\n  ${SENTINEL} <url>\nonce it answers. A second run reuses a preview that is still up.\nSites are declared in .claude/ran-harness/${CONFIG_NAME}.\n`)
    return
  }
  if (args.error) stop(`site-preview: ${args.error}`)

  const here = dirname(fileURLToPath(import.meta.url))
  // This file lives at <repo>/.claude/ran-harness/, so the repo is two folders up.
  const root = resolve(args.root || join(here, '..', '..'))
  const configDir = join(root, '.claude', 'ran-harness')
  const configPath = join(configDir, CONFIG_NAME)

  const read = readJson(configPath)
  if (read.error === 'missing') stop(`No preview config at ${configPath}.\nRun /setup in this repo to set the preview up.`)
  if (read.error) stop(`${configPath} is not valid JSON: ${read.error}`)
  const { sites, errors } = validateConfig(read.value)
  if (errors.length) stop(`${configPath} has ${errors.length} problem${errors.length === 1 ? '' : 's'}:\n${errors.map((e) => `  ${e}`).join('\n')}`)

  const picked = pickSite(sites, args.site, args.type)
  if (picked.error) stop(picked.error)
  const { name, site } = picked
  const siteDir = resolve(root, site.dir)
  if (!existsSync(siteDir)) stop(`Site "${name}": the folder ${site.dir} does not exist (see "dir" in ${configPath}).`)

  // --- reuse: this worktree's preview of this site, still answering
  const stateDir = join(configDir, STATE_DIR)
  const statePath = join(stateDir, `${name}.json`)
  const state = readJson(statePath).value
  if (state && typeof state.url === 'string' && served(await statusOf(state.url))) {
    say(`"${name}" is already running in this worktree, reusing it (stop that server to restart)`)
    process.stdout.write(`${SENTINEL} ${state.url}\n`)
    return
  }
  rmSync(statePath, { force: true })

  // --- Quarto: borrow the main checkout's built pages, or say what the first preview will cost
  if (site.type === 'quarto') {
    const wt = spawnSync('git', ['-C', root, 'worktree', 'list', '--porcelain'], { encoding: 'utf8', windowsHide: true })
    const main = wt.status === 0 ? mainCheckout(wt.stdout) : null
    let cache = { copied: [], built: true }
    try {
      cache = borrowQuartoCache(siteDir, main ? resolve(main, site.dir) : null)
    } catch (e) {
      say(`could not borrow the main checkout's built pages (${e.message}), carrying on without them`)
      cache = { copied: [], built: false }
    }
    if (cache.copied.length) say(`borrowed the main checkout's built pages (${cache.copied.join(', ')}) from ${main}: a borrowed page can be stale until it is visited`)
    if (!cache.built) {
      const pages = countPages(siteDir)
      say(`no built pages in this worktree or the main checkout: the first preview renders the whole site${pages ? `, about ${pages} page${pages === 1 ? '' : 's'}` : ''}, before it answers`)
    }
  }

  // --- pre-steps, the repo's own: installs, page generators
  for (const cmd of site.pre || []) {
    say(`pre: ${cmd}`)
    const r = spawnSync(cmd, { cwd: siteDir, shell: true, stdio: 'inherit' })
    if (r.status !== 0) stop(`site-preview: pre-step failed (${r.error ? r.error.message : `exit ${r.status}`}): ${cmd}`, r.status || 1)
  }

  const hasFile = (f) => existsSync(join(siteDir, f)) || existsSync(join(root, f))
  let child = null
  let done = false
  const finish = (code) => {
    if (done) return
    done = true
    rmSync(statePath, { force: true })
    killTree(child)
    process.exit(code)
  }
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) {
    try {
      process.on(sig, () => finish(130))
    } catch {
      // not every signal exists on every platform
    }
  }

  // --- start, on the home port or the next free one. A port lost between the probe and the
  // server's own bind (another worktree starting in the same second) is retried one port up.
  let port = await freePort(homePort(root, name))
  for (let attempt = 1; ; attempt++) {
    if (port === null) stop(`site-preview: no free port in ${PORT_BASE}-${PORT_BASE + PORT_SPAN - 1}`)
    const url = siteUrl(port, site.path)
    const command = startCommand(site, port, hasFile, args.extra)
    say(`starting "${name}" (${site.type}) in ${site.dir}: ${command}`)
    child = spawn(command, { cwd: siteDir, shell: true, stdio: 'inherit', detached: process.platform !== 'win32' })
    let exit = null
    child.once('exit', (code) => (exit = code ?? 1))
    child.once('error', (e) => {
      say(`could not start: ${e.message}`)
      exit = 1
    })

    let status = null
    while (exit === null && status === null) {
      await sleep(1000)
      status = await statusOf(url)
    }
    if (exit === null) {
      mkdirSync(stateDir, { recursive: true })
      // The folder ignores itself, so the saved URL never shows up in git status.
      if (!existsSync(join(stateDir, '.gitignore'))) writeFileSync(join(stateDir, '.gitignore'), '*\n')
      writeFileSync(statePath, JSON.stringify({ url, port, pid: process.pid, started: new Date().toISOString() }, null, 2) + '\n')
      if (!served(status)) say(`${url} answers ${status}: check "path" for "${name}" in ${configPath}`)
      process.stdout.write(`${SENTINEL} ${url}\n`)
      child.once('exit', (code) => finish(code ?? 1))
      if (child.exitCode !== null) finish(child.exitCode)
      return
    }
    if (attempt < 3 && !(await isFree(port))) {
      say(`port ${port} was taken while the server started, trying the next one`)
      port = await freePort(port + 1 >= PORT_BASE + PORT_SPAN ? PORT_BASE : port + 1)
      continue
    }
    finish(exit)
  }
}

// Importing this from the test must stay side-effect free.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))
