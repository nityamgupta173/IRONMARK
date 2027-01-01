import { copyFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
copyFileSync('dist/IRONMARK.html', 'dist/index.html')
copyFileSync('dist/Armor Lab.html', 'dist/lab.html')
writeFileSync('dist/.nojekyll', '')
console.log('Web entry points ready: dist/index.html, dist/lab.html, dist/.nojekyll')
