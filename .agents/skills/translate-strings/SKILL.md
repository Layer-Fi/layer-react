---
name: translate-strings
description: Fill fr-CA translations for strings added or changed in this branch; run after adding or editing t() calls, before opening a PR
---

# Translate strings

`en-US` is generated from the `t()` inline defaults. `fr-CA` is written here, in the same PR as
the code. See [`src/assets/locales/SKILL.md`](../../../src/assets/locales/SKILL.md) for keys,
namespaces, and the helpers.

## Steps

1. Extract the keys:

   ```sh
   npx i18next-cli extract --sync-primary
   ```

   This writes the English values, scaffolds new `fr-CA` keys as `""`, and drops keys no longer
   used in code.

2. List what needs French:

   ```sh
   git diff origin/main -- src/assets/locales/en-US
   grep -rn '""' src/assets/locales/fr-CA
   ```

   Every added leaf and every changed English value is a key to translate.

3. Load the shared skill `layerfi:fr-ca-translation` for the style guide and glossary. Then edit
   `src/assets/locales/fr-CA/**/*.json`:
   - fill every `""`;
   - retranslate every key whose English changed in the diff;
   - treat a `fr-CA` value identical to its English as untranslated unless it is placeholder-only,
     an acronym, a brand or place name, or a word spelled the same in French;
   - keep every `{{placeholder}}` with the same name, every `<tag>` wrapper used by `<Trans>`,
     and the `_one` / `_other` / `_many` suffixes. French `_many` is usually the `_other` text;
   - use the typographic apostrophe `’`;
   - do not restyle a non-empty value the diff did not touch.

4. Check:

   ```sh
   npm run i18n:check
   ```

   It fails on an empty value, a placeholder mismatch, or a key extraction has not written yet.

5. Commit the JSON with the feature change.
