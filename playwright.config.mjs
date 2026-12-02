import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const root = import.meta.dirname
const mode = process.env.PARITY_MODE || 'candidate'
if (!['baseline','recheck','candidate'].includes(mode)) throw Error('Unknown PARITY_MODE')
const isMain = mode !== 'candidate'
const port = isMain ? 18441 : 18442
const baseURL = `http://127.0.0.1:${port}`
const dist = isMain ? path.join(process.env.BASELINE_WORKTREE || '', 'dist') : path.join(root,'dist')
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim()
if (isMain) {
  const main = fs.realpathSync(process.env.BASELINE_WORKTREE)
  const frozen = JSON.parse(fs.readFileSync(path.join(root,'tests/frozen.json')))
  if (git('-C',main,'rev-parse','HEAD')!==frozen.main || git('-C',main,'status','--porcelain') || git('-C',main,'branch','--show-current') || main===root) throw Error('Expected clean detached frozen main')
  const hash = x=>createHash('sha256').update(x).digest('hex')
  const files = fs.readdirSync(dist,{recursive:true}).filter(f=>fs.statSync(path.join(dist,f)).isFile()).sort()
  if (hash(files.map(f=>`${f}\0${hash(fs.readFileSync(path.join(dist,f)))}\n`).join(''))!==frozen.distSha256) throw Error('Frozen production bundle digest mismatch')
}
if (process.argv.some(a=>a.startsWith('--update-snapshots') || /^-u/.test(a))) throw Error('Use guarded PARITY_MODE=baseline; CLI updates forbidden')
export default {
 testDir:'./tests', testMatch:'**/*.parity.spec.cjs', workers:1, retries:0, timeout:35000,
 outputDir:'tests/.results', reporter:'list', updateSnapshots: mode==='baseline'?'all':'none',
 snapshotPathTemplate:'{testDir}/goldens/{projectName}/{arg}{ext}',
 expect:{timeout:6000,toHaveScreenshot:{threshold:0,maxDiffPixels:0,animations:'disabled',caret:'hide',scale:'css'}},
 webServer:{command:'node tests/serve.mjs',cwd:root,url:baseURL,reuseExistingServer:false,env:{PARITY_DIST:path.resolve(dist),PARITY_PORT:String(port)}},
 use:{baseURL,headless:true,deviceScaleFactor:1,locale:'en-US',timezoneId:'UTC',colorScheme:'light',reducedMotion:'no-preference',serviceWorkers:'block',trace:'retain-on-failure',launchOptions:{proxy:{server:'http://127.0.0.1:9',bypass:'127.0.0.1'}}},
 projects:['chromium','webkit'].flatMap(browserName=>[{name:browserName+'-desktop',use:{browserName,viewport:{width:1440,height:900}}},{name:browserName+'-mobile',use:{browserName,viewport:{width:390,height:844},isMobile:true,hasTouch:true}}])
}
