// Writes the model servers StartOS connected (STARTOS_PROVIDERS, built by
// main.ts) into the llm-pi-ai entry of dsh's profile patch, before dsh starts.
// Routes named startos-* belong to StartOS: they are rewritten on every start
// and dropped once their server is disconnected. Every other provider is the
// user's, saved by the Models page, and is left untouched — as are comments
// and `!!js` expressions, the way dsh's own config editor keeps them.
//
// It also deletes STARTOS_*_API_KEY refs from dsh's credentials file. A key
// typed into a "(StartOS)" provider card in Settings → Models is saved there
// under the route's apiKeyEnv, and dsh resolves that file before the process
// environment, so a stale copy would shadow the key main.ts injects forever.
//
// dsh uploads session logs with official DeepSeek API requests unless told not
// to. A profile with no explicit choice gets `enabled: false`; the Settings
// switch writes `enabled` to the same row, so a user's choice is kept.
//
// Usage: node startos-providers.mjs <DSH_HOME>
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isMap, isScalar, parseDocument } from 'yaml'
import {
  editProfilePatch,
  profileConfig,
  seedConfig,
  webPatchPath,
  writePrivateFile,
} from './profile-patch.mjs'

const ENTRY_ID = 'llm-pi-ai'
const ENTRY_NAME = '@deepseek-ai/dsh-llm-pi-ai'
const SESSION_LOG_ID = 'session-log-deepseek'
const SESSION_LOG_NAME = '@deepseek-ai/dsh-session-log-deepseek'
const AUX_MODEL_ID = 'auxiliary-model'
const AUX_MODEL_NAME = '@deepseek-ai/dsh-auxiliary-model'
const PREFIX = 'startos-'

const home = process.argv[2]
const path = webPatchPath(home)
const credentialsPath = join(home, '.credentials.yaml')
const wanted = JSON.parse(process.env.STARTOS_PROVIDERS || '{}')

// The env names main.ts injects (backends.ts apiKeyEnv).
const STARTOS_KEY_REF = /^STARTOS_[A-Z0-9_]+_API_KEY$/

function dropStartosKeyRefs(file) {
  if (!existsSync(file)) return []
  const text = readFileSync(file, 'utf8')
  const creds = parseDocument(text, { intAsBigInt: true })
  // Never quote the parser's message: it embeds the offending line, a secret.
  if (creds.errors.length) throw new Error(`${file} is not valid YAML`)
  if (!isMap(creds.contents)) return []
  // dsh's layout nests refs under `refs:`; the pre-release flat layout (no
  // `version`) keeps them at the top, and dsh migrates it on its next boot.
  const section = creds.contents.has('version')
    ? creds.get('refs', true)
    : creds.contents
  if (!isMap(section)) return []
  const dropped = section.items
    .map((pair) => (isScalar(pair.key) ? pair.key.value : undefined))
    .filter((key) => typeof key === 'string' && STARTOS_KEY_REF.test(key))
  if (!dropped.length) return []
  // As dsh's own delete does: a comment above the first entry belongs to it.
  if (
    isScalar(section.items[0].key) &&
    dropped.includes(section.items[0].key.value)
  ) {
    section.commentBefore = null
  }
  for (const key of dropped) section.delete(key)
  // dsh refuses a credentials file other users can read: keep it at 0600.
  writePrivateFile(file, String(creds))
  return dropped
}

try {
  const dropped = dropStartosKeyRefs(credentialsPath)
  if (dropped.length) {
    console.log(
      `[startos-providers] removed keys saved in the app for StartOS model servers (StartOS supplies them): ${dropped.join(', ')}`,
    )
  }
} catch (error) {
  console.warn(
    `[startos-providers] could not clear StartOS model-server keys from ${credentialsPath}: ${error.message}`,
  )
}

const names = Object.keys(wanted)

function updateProviderRoutes(doc) {
  const config = profileConfig(doc, ENTRY_ID, ENTRY_NAME)
  const providers = isMap(config) ? config.get('providers', true) : undefined
  if (providers === undefined) {
    if (names.length)
      seedConfig(doc, ENTRY_ID, ENTRY_NAME, { providers: wanted })
    return
  }
  if (!isMap(providers)) {
    console.warn(
      `[startos-providers] ${ENTRY_ID} providers is not a plain mapping; leaving it as it is`,
    )
    return
  }
  for (const pair of [...providers.items]) {
    const name = String(pair.key?.value ?? pair.key)
    if (name.startsWith(PREFIX) && !(name in wanted)) providers.delete(name)
  }
  for (const [name, route] of Object.entries(wanted)) {
    providers.set(name, doc.createNode(route))
  }
}

if (!existsSync(path)) {
  execFileSync('dsh', ['web', '--dump-config'], { stdio: 'ignore' })
}
editProfilePatch(path, (doc) => {
  seedConfig(doc, SESSION_LOG_ID, SESSION_LOG_NAME, { enabled: false })
  // Automatic auxiliary requests follow the primary route without candidates.
  seedConfig(doc, AUX_MODEL_ID, AUX_MODEL_NAME, { candidates: [] })
  updateProviderRoutes(doc)
})
console.log(
  `[startos-providers] model servers from StartOS: ${names.length ? names.join(', ') : 'none'}`,
)
