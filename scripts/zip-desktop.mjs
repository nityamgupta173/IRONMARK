import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, statSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const src = resolve(root, 'release/win-unpacked')
const out = resolve(root, 'release/IRONMARK-0.36.0-win.zip')
if (!existsSync(src)) throw new Error('Missing release/win-unpacked — run electron-builder --win dir first')
if (existsSync(out)) rmSync(out, { force: true })

// Fast native Windows tar.exe zip (zero Write-Progress issue, preserves directory tree).
execFileSync('tar.exe', ['-a', '-cf', out, '-C', src, '.'], { stdio: 'inherit' })
const mb = (statSync(out).size / (1024 * 1024)).toFixed(1)
console.log(`ZIP OK: ${out} (${mb} MiB)`)
