import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { isMap, isScalar, isSeq, parseDocument } from 'yaml'

export function webPatchPath(home) {
  return join(home, 'profiles', 'web', 'cordis.patch.yml')
}

export function writePrivateFile(path, text) {
  writeFileSync(`${path}.startos-tmp`, text, { mode: 0o600 })
  renameSync(`${path}.startos-tmp`, path)
}

export function editProfilePatch(path, change) {
  const before = readFileSync(path, 'utf8')
  const doc = parseDocument(before, {
    customTags: [{ tag: 'tag:yaml.org,2002:js', resolve: (value) => value }],
  })
  if (doc.errors.length) throw new Error(`${path} is not valid YAML`)
  if (!isSeq(doc.contents)) throw new Error(`${path} is not a YAML sequence`)
  doc.contents.flow = false
  change(doc)
  const after = String(doc)
  if (after !== before) writePrivateFile(path, after)
}

// A patch without a config key does not replace the preceding config.
function configRow(doc, id, name) {
  return doc.contents.items.findLast(
    (row) =>
      isMap(row) &&
      row.get('id') === id &&
      !row.has('insert') &&
      (!row.get('name') || row.get('name') === name) &&
      row.has('config'),
  )
}

export function profileConfig(doc, id, name) {
  return configRow(doc, id, name)?.get('config', true)
}

// Never replace a config expression or alias with defaults.
export function seedConfig(doc, id, name, defaults) {
  const row = configRow(doc, id, name)
  const config = row?.get('config', true)
  if (isMap(config)) {
    for (const [key, value] of Object.entries(defaults)) {
      if (!config.has(key)) config.set(key, doc.createNode(value))
    }
  } else if (
    config == null ||
    (isScalar(config) && config.value === null && !config.tag)
  ) {
    const node = doc.createNode(defaults)
    if (row) row.set('config', node)
    else doc.add(doc.createNode({ id, name, config: node }))
  }
}
