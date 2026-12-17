---
type: agent_requested
description: Code review guidelines for @layerfi/components. Read when reviewing a pull request in this repository.
---

# Code review guidelines

Companion to `.cursor/BUGBOT.md` and `.augment/code_review_guidelines.yaml` with the same rules. All are distilled from `AGENTS.md` and the colocated `SKILL.md` files; update them together.

Do not flag anything that `eslint.config.mjs`, `stylelint.config.mjs`, or `tsc --noEmit` already fails the PR on: import order and boundaries, `react-hooks/exhaustive-deps`, `no-explicit-any` and the `no-unsafe-*` family, inline type imports, unused vars, quotes, semicolons, indent, and CSS property order.

## Files to ignore

Do not review changes in these paths:

- `src/fixtures/generated/**`
- `consumer-fixtures/**`
- `dist/**`
- `storybook-static/**`
- `package-lock.json`
- `.claude/**`

`src/assets/locales/**` is deliberately not ignored: a hand edit to `en-US` is a bug to flag, and a `fr-CA` edit must keep the English placeholders and plural forms.

## Money, number, and date formatting in an embeddable, localizable library

Applies to: `src/**/*.ts`, `src/**/*.tsx`

- **`currency_values_are_cents`** (high): Currency values are cents and percent values are fractions, everywhere in this codebase. A currency input handed dollars, or a percent input handed 7 instead of 0.07, is a real bug. Check unit consistency whenever a monetary or percentage value crosses a boundary.
- **`no_hand_formatting`** (high): Never format currency, percentages, numbers, or dates by hand — no string concatenation, toFixed, inline Intl.NumberFormat, or toLocaleDateString. Use useIntlFormatter() or `<MoneySpan>`. Hand-formatting breaks localization for consumers.
- **`date_format_enum`** (medium): Date formatters take a DateFormat enum value, never a format string.
- **`no_raw_bigdecimal_in_state`** (high): Raw BigDecimal held in form or React state triggers TypeScript error TS2589 (excessively deep type instantiation). Use NonRecursiveBigDecimal and thread the rich type as a prop instead.

## Every user-visible string must be translatable

Applies to: `src/**/*.ts`, `src/**/*.tsx`, `src/assets/locales/**/*.json`, `src/assets/locales/**/index.ts`

- **`all_strings_translated`** (high): Every user-visible string goes through t('ns:category.key', 'Default') with an inline default — including aria-label, title, placeholder, table headers, and empty-state copy. A hardcoded string is untranslatable for consumers.
- **`no_source_locale_edits`** (high): Never hand-edit the English JSON under src/assets/locales/en-US. It is generated from the t() inline defaults, so an edit here is overwritten on the next extract. The string belongs in the t() call. fr-CA edits are expected in feature PRs and must keep every {{placeholder}} and plural form of the English.

## Effect Schema definitions are the source of truth for every API contract

Applies to: `src/schemas/**`, `src/hooks/api/**`, `src/types/**`

- **`nullish_or_by_default`** (high): Optional or nullable API fields use Schema.NullishOr, not NullOr or optional alone. The backend omits a field on one endpoint and returns null on another; anything narrower has broken decoding before.
- **`msw_handler_required`** (high): Every method file under src/hooks/api/** needs a matching MSW handler at the mirrored path in src/msw/api/**, registered in the enclosing handlers.ts. Unhandled layerfi.com requests hard-fail Vitest and Storybook, and CI enforces coverage via npm run msw:check-coverage.
- **`schema_before_guessing`** (medium): Do not invent a schema for a backend response. If the PR adds a schema for an endpoint whose contract is not obviously established, flag that the API contract should be confirmed first.
- **`no_wire_types_in_types_dir`** (medium): src/types/** is for internal-only types with no wire format. Anything the API sends or receives belongs in src/schemas as an Effect schema.

## MSW mocks, generated fixture data, and the test payloads that use them

Applies to: `src/msw/**`, `src/fixtures/**`, `src/testUtils/**`, `**/*.test.ts`, `**/*.test.tsx`, `**/*.storyData.tsx`

- **`no_handwritten_snake_case`** (high): Never hand-write snake_case JSON where a decoded value belongs — mocks, fixtures, storyData, and component tests. Mocks hold decoded values and encode through the schema, so wire-format changes propagate automatically. Do NOT flag schema decoder tests under src/schemas: those must supply encoded wire payloads to exercise decoding, and snake_case there is correct.
- **`msw_no_runtime_hook_imports`** (high): src/msw may not value-import @api/* or @hooks/*. Type imports are fine. Handlers load before per-test mocks apply, so a runtime import breaks unrelated Vitest suites.
- **`regenerate_committed_fixtures`** (high): A change to a fixture schema or generator must come with regenerated, committed src/fixtures/generated/*.gen.ts from npm run fixtures:generate. CI fails on staleness.

## SWR owns server state, Zustand owns UI state, Context is dependency injection

Applies to: `src/hooks/**`, `src/providers/**`, `src/components/**`, `src/views/**`

- **`no_raw_swr_or_fetch`** (high): No useSWR or fetch in feature code. Use the factories in @hooks/utils/swr — createQueryHook, createInfiniteQueryHook, createMutationHook. They own auth, businessId, locale cache keying, and error handling.
- **`no_threaded_business_id`** (medium): businessId and auth are injected by the provider stack. A component passing either down as a prop is working around the injection.
- **`no_server_state_in_stores`** (high): Never mirror server data into a Zustand store. SWR owns server state. Duplicated server state goes stale and diverges from the cache.
- **`no_setstate_during_render`** (high): Never call setState during render. Use an effect, or derive the value.
- **`derive_dont_synchronize`** (high): Do not use useEffect plus setState to produce a value that can be derived during render from props or existing state. Derived values are always consistent and skip the extra render.
- **`invalidate_after_writes`** (medium): A mutation must invalidate the caches it affects — createResourceGlobalCacheActions plus useOnTriggerSuccess. A write with no invalidation leaves stale data on screen.
- **`memoize_deliberately`** (medium): useCallback and useMemo only for props to memo()ed children, dependency-array entries, or genuinely expensive computations. Never memoize primitives. Do memoize object and array literals returned from a custom hook — unmemoized returns break every consumer's dependency arrays.

## Design-system primitives and themeable CSS for a library that must be brandable and mountable more than once per page

Applies to: `src/components/**`, `src/views/**`, `src/styles/**`, `**/*.scss`

- **`explicit_component_config`** (medium): Flag a consumer-facing component config hidden or removed behind context, a view-level config that ambiguously controls several configurable subcomponents, or one prop added per styling knob. Components take one nested config explicitly; composed views forward targeted configs through slotProps, with separate configs when instances may differ. Use context only for genuinely implicit, subtree-stable dependency injection.
- **`build_on_ui_primitives`** (medium): Build on @ui before writing new markup. Reach for HStack/VStack instead of raw div, and Span/P/Label/Header instead of raw text elements. Genuinely new reusable primitives go in src/components/ui, not inside a feature.
- **`no_inline_styles_or_class_concat`** (high): No style prop, no inline styles, no utility class strings, and no class names built by concatenation. Consumers restyle us by class name; concatenated names are ungreppable and unthemeable.
- **`tokens_not_hardcoded_values`** (high): Colors and spacing come from src/styles/variables.scss. Hardcoded hex values or pixel spacing break consumer theming.
- **`variants_as_data_attributes`** (medium): Express component variants as data-* attributes via toDataProperties and select on them in SCSS, rather than adding conditional class names.
- **`flat_greppable_selectors`** (medium): Write flat, greppable SCSS selectors. Nest only modifiers of the current selector; never build element names with &__Element, since the resulting class cannot be found by searching for it.
- **`mobile_variant_required`** (high): Any new data-dense surface — a table, a list, a selection or filter UI — needs a mobile variant, not just a desktop one that reflows. The library is embedded at arbitrary widths inside consumer layouts, so a desktop-only surface is broken for a real subset of users. Render per-size variants with ResponsiveComponent (@components/utility/ResponsiveComponent) using a slots record and a resolveVariant function.
- **`use_existing_mobile_surfaces`** (medium): Do not reimplement a mobile list or a mobile drawer. MobileList, PaginatedMobileList, MobileListItem, and MobileListSection live in @blocks/MobileList; MobileSelectionDrawer and MobileSelectionDrawerWithTrigger live in @blocks/MobileSelectionDrawer. A bespoke card list or bottom sheet diverges from the rest of the library's mobile behavior.
- **`size_classes_from_breakpoints`** (medium): Responsiveness is JS-driven off measured width, not CSS media queries alone. Size classes come from BREAKPOINTS in @utils/shared/size/screenSizeBreakpoints (mobile under 500, tablet under 760, desktop above). Read element size with @hooks/utils/size/useElementSize or useElementViewSize. Flag hardcoded pixel thresholds and inline width ternaries scattered through JSX.
- **`css_variables_need_layer_root`** (high): CSS variables only exist under the design-system root classes (.Layer__component, .Layer__Portal). Portals and bare primitives rendered outside one will silently lose all theming.
- **`reuse_conditional_render_abstractions`** (medium): Do not hand-roll loading, empty, or error branches. Use ConditionalBlock for a single data object and ConditionalList for an array, with DataState, SkeletonLoader, and SkeletonTableLoader for the visuals. Hand-rolled branches drift from the rest of the library's loading and empty UX.
- **`reuse_table_abstractions`** (medium): Do not hand-build tables. Use SimpleDataTable, DataTable, PaginatedDataTable, ExpandableDataTable, or VirtualizedDataTable, and take pagination state from @hooks/utils/pagination rather than managing it by hand.
- **`forms_use_app_form`** (medium): Forms are built on useAppForm plus the Form*Field components, with validators from @utils/shared/form/validators rather than reimplemented inline.

## Type safety across the library

Applies to: `src/**/*.ts`, `src/**/*.tsx`

- **`explain_casts`** (medium): An `as` cast needs a short comment saying why it is safe. Unexplained casts at boundaries hide decoding bugs.
- **`derive_types`** (medium): Derive types rather than restating them by hand: typeof Schema.Type, Parameters<typeof useHook>[0], Pick<...>, ReturnType<...>. Hand-restated types drift from their source.

## The npm package surface

Applies to: `src/index.tsx`

- **`index_exports_are_public_api`** (high): Anything exported from src/index.tsx is public API for @layerfi/components consumers. Flag any addition, removal, or rename here and state plainly that it is a public API change that must be called out in the PR description.

## Storybook stories, each of which is a Chromatic snapshot

Applies to: `**/*.stories.tsx`

- **`gallery_over_per_variant_stories`** (low): Every story is a billed Chromatic snapshot. Pack primitive variants into a single gallery story instead of adding one story per variant.
