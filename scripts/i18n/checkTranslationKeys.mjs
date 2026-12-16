/**
 * Guards the six ways the translation manifest goes wrong:
 *
 *  1. one key carrying two different English defaults — extraction keeps whichever call site it
 *     visits last, so the loser silently renders the other component's copy,
 *  2. a key filed under a namespace or owner that doesn't match the file using it,
 *  3. `en-US` and `fr-CA` drifting apart structurally,
 *  4. straight `'` in user-visible copy, which should be a typographic `’`,
 *  5. a key used in code that extraction has not written to `en-US` yet,
 *  6. a translated value that is empty or whose `{{placeholders}}` differ from the English.
 *
 * Scope is whatever the extractor extracts, so tests and stories are excluded —
 * `i18next.config.ts` ignores them.
 */
import { collectCallSites } from './callSites.mjs'
import { hasPluralFamilyIn, OWNER_EXEMPT_NAMESPACES, ownerOf, pluralCategoriesFor, splitPluralCategory } from './keyGrammar.mjs'
import { SHARED_NAMESPACES, ownershipFor } from './keyOwnership.mjs'
import { LOCALES, readLocale, SOURCE_LOCALE } from './localeManifests.mjs'

const checkConflictingDefaults = (sites, fail) => {
  const byKey = new Map()
  for (const site of sites) {
    if (!byKey.has(site.key)) byKey.set(site.key, new Map())
    const defaults = byKey.get(site.key)
    if (!defaults.has(site.defaultValue)) defaults.set(site.defaultValue, [])
    defaults.get(site.defaultValue).push(site)
  }

  for (const [key, defaults] of byKey) {
    if (defaults.size < 2) continue
    fail(`${key} has ${defaults.size} different English defaults:`)
    for (const [value, at] of defaults) {
      fail(`    ${JSON.stringify(value)}`)
      for (const site of at) fail(`      ${site.file}${site.line ? `:${site.line}` : ''}`)
    }
  }
}

const checkKeyLocation = (sites, fail) => {
  const seen = new Set()
  for (const { file, key, line } of sites) {
    const marker = `${file}:${key}`
    if (seen.has(marker)) continue
    seen.add(marker)

    const separator = key.indexOf(':')
    const namespace = key.slice(0, separator)
    if (SHARED_NAMESPACES.includes(namespace) || OWNER_EXEMPT_NAMESPACES.includes(namespace)) continue

    const zone = ownershipFor(file)
    if (!zone || zone.grandfathered) continue

    if (!zone.allowsAnyDomain && namespace !== zone.namespace) {
      fail(`${file}:${line} uses '${key}' but may only use '${zone.namespace}:' or a shared namespace`)
      continue
    }

    if (namespace === zone.namespace && ownerOf(key) !== zone.owner) {
      fail(`${file}:${line} uses '${key}' but keys owned by this file must start with '${namespace}:${zone.owner}.'`)
    }
  }
}

/** U+0027 and U+02BC read as apostrophes but break search and look wrong beside U+2019. */
const checkApostrophes = (fail) => {
  for (const locale of LOCALES) {
    for (const [key, value] of Object.entries(readLocale(locale))) {
      if (typeof value === 'string' && /['ʼ]/.test(value)) {
        fail(`${locale} ${key} uses a straight apostrophe, expected ’: ${JSON.stringify(value)}`)
      }
    }
  }
}

const checkLocaleParity = (fail) => {
  const sourceKeys = new Set(Object.keys(readLocale(SOURCE_LOCALE)))

  for (const locale of LOCALES) {
    if (locale === SOURCE_LOCALE) continue
    const target = readLocale(locale)
    const localeCategories = pluralCategoriesFor(locale)

    for (const key of sourceKeys) {
      if (!(key in target)) fail(`${locale} is missing ${key}`)
    }
    for (const key of Object.keys(target)) {
      if (sourceKeys.has(key)) continue

      // English has no `_many`, but French does; that form is extra, not drift.
      const plural = splitPluralCategory(key)
      const isLocaleOnlyForm = plural
        && localeCategories.has(plural.category)
        && hasPluralFamilyIn(plural.base, sourceKeys)
      if (!isLocaleOnlyForm) fail(`${locale} has ${key}, which ${SOURCE_LOCALE} does not`)
    }
  }
}

/** Extraction has not run since this key was added to the code. */
const checkUnextracted = (sites, fail) => {
  const sourceKeys = new Set(Object.keys(readLocale(SOURCE_LOCALE)))

  // Extraction emits a plural form per configured locale, so a category English does not use is
  // absent by design — but only for a base English really pluralizes, or `…_greater_than_zero`
  // reads as a plural form and escapes the check.
  const sourceCategories = pluralCategoriesFor(SOURCE_LOCALE)
  const isForeignPluralForm = (key) => {
    const plural = splitPluralCategory(key)
    return Boolean(plural)
      && !sourceCategories.has(plural.category)
      && hasPluralFamilyIn(plural.base, sourceKeys)
  }

  for (const key of new Set(sites.map(site => site.key))) {
    if (!sourceKeys.has(key) && !isForeignPluralForm(key)) {
      fail(`${key} is used in code but absent from ${SOURCE_LOCALE}; run npx i18next-cli extract --sync-primary`)
    }
  }
}

const PLACEHOLDER = /\{\{\s*([^}]+?)\s*\}\}/g
const placeholdersOf = value => new Set([...String(value).matchAll(PLACEHOLDER)].map(match => match[1]))

/** Every translated value is filled in and references the same placeholders as the English. */
const checkTranslated = (fail) => {
  const source = readLocale(SOURCE_LOCALE)

  for (const locale of LOCALES) {
    if (locale === SOURCE_LOCALE) continue

    // Walks the target's keys, not the source's: a locale-only plural form such as French
    // `_many` is scaffolded as `""` and has no English counterpart to walk from.
    for (const [key, value] of Object.entries(readLocale(locale))) {
      if (String(value).trim() === '') {
        fail(`${locale} ${key} is empty`)
        continue
      }

      const plural = splitPluralCategory(key)
      const sourceKey = key in source ? key : plural && `${plural.base}_other`
      if (!sourceKey || !(sourceKey in source)) continue // parity already reports the drift

      const expected = placeholdersOf(source[sourceKey])
      const actual = placeholdersOf(value)
      if (expected.size !== actual.size || [...expected].some(name => !actual.has(name))) {
        fail(`${locale} ${key} uses placeholders [${[...actual]}] but ${SOURCE_LOCALE} uses [${[...expected]}]`)
      }
    }
  }
}

const runChecks = async () => {
  const failures = []
  const fail = message => failures.push(message)
  const sites = await collectCallSites()

  checkConflictingDefaults(sites, fail)
  checkKeyLocation(sites, fail)
  checkLocaleParity(fail)
  checkApostrophes(fail)
  checkUnextracted(sites, fail)
  checkTranslated(fail)

  if (failures.length === 0) {
    console.log(`i18n: ok (${new Set(sites.map(site => site.key)).size} keys)`)
    return
  }

  console.error('i18n check failed:\n')
  for (const message of failures) console.error(`  ${message}`)
  console.error(`\n${failures.length} problem(s). See src/assets/locales/SKILL.md.`)
  process.exitCode = 1
}

await runChecks()
