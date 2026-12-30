import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { isMap } from 'yaml'
import {
  editProfilePatch,
  profileConfig,
  seedConfig,
  webPatchPath,
} from './profile-patch.mjs'

const standardTitle = [
  'session-title-llm',
  '@deepseek-ai/dsh-session-title-first-prompt-llm',
]
const allPromptsTitle = [
  'optional-session-title-all-prompts',
  '@deepseek-ai/dsh-session-title-all-prompts-llm',
]
const titleBundle = '@deepseek-ai/dsh-experimental-session-titles-bundle'

function modelSlot(task) {
  return [`auxiliary-model-${task}`, '@deepseek-ai/dsh-auxiliary-model/slot']
}

function migrateTitle(doc, activeTitle) {
  for (const strategy of [standardTitle, allPromptsTitle]) {
    const config = profileConfig(doc, ...strategy)
    if (!isMap(config) || !config.has('provider') || !config.has('model'))
      continue
    // Both strategies now share the active strategy's model preference.
    if (strategy === activeTitle) {
      seedConfig(doc, ...modelSlot('session-title'), {
        model: {
          provider: config.get('provider', true),
          model: config.get('model', true),
        },
      })
    }
    config.delete('provider')
    config.delete('model')
  }
}

function migrateTimeline(doc) {
  const config = profileConfig(
    doc,
    'timeline-experimental',
    '@deepseek-ai/dsh-timeline',
  )
  if (!isMap(config) || !config.has('reportReasoningEffort')) return
  seedConfig(doc, ...modelSlot('timeline-report'), {
    reasoningEffort: config.get('reportReasoningEffort', true),
  })
  config.delete('reportReasoningEffort')
}

function migratePaidProvider(config) {
  if (!isMap(config)) return undefined
  const provider = config.get('provider')
  if (provider !== 'deepseek-account' && provider !== 'deepseek-official')
    return undefined
  config.set('provider', 'llm')
  return provider
}

function migrateTranslation(doc) {
  const translator = profileConfig(
    doc,
    'translator',
    '@deepseek-ai/dsh-experimental-translator',
  )
  if (isMap(translator)) {
    for (const [oldKey, newKey] of [
      ['deepseekTimeoutMs', 'llmTimeoutMs'],
      ['deepseekMaxOutputTokens', 'llmMaxOutputTokens'],
    ]) {
      if (!translator.has(oldKey)) continue
      if (!translator.has(newKey))
        translator.set(newKey, translator.get(oldKey, true))
      translator.delete(oldKey)
    }
  }
  const defaultProvider = migratePaidProvider(translator)
  const webProvider = migratePaidProvider(
    profileConfig(
      doc,
      'cot-translation',
      '@deepseek-ai/dsh-experimental-client-ui-cot-translation',
    ),
  )
  const provider = webProvider ?? defaultProvider
  const slot = modelSlot('translation')
  const preference = profileConfig(doc, ...slot)
  if (provider && !(isMap(preference) && preference.has('model'))) {
    seedConfig(doc, ...slot, {
      model: { provider, model: 'deepseek-flash' },
      reasoningEffort: 'off',
    })
  }
}

const path = webPatchPath(process.argv[2])
if (existsSync(path)) {
  const manifestPath = join(dirname(path), 'package.json')
  const bundles = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, 'utf8')).dsh?.profile?.bundles
    : undefined
  editProfilePatch(path, (doc) => {
    migrateTitle(
      doc,
      bundles?.includes(titleBundle) ? allPromptsTitle : standardTitle,
    )
    migrateTimeline(doc)
    migrateTranslation(doc)
  })
}
