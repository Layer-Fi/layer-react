---
name: forms
description: Building a form — useAppForm, the Form*Field components, validators, submit and error handling, testing
applies_to: src/components/blocks/Form/**, src/hooks/features/forms/**, src/utils/form/**
---

# Forms

Forms are TanStack Form via the app wrapper. Never wire a raw `<Input>`/`<Select>` to `useState`
— every field goes through a `Form*Field` component so label association, error display, ARIA
invalid state, and read-only handling come for free.

## The shape of a form

Split it in two: a **hook** owning state, validation, and submission; a **component** rendering
fields. `CustomAccountForm` + `useCustomAccountForm` is the reference pair.

```ts
// useThingForm.ts
export const useThingForm = ({ onSuccess }: { onSuccess?: (thing: Thing) => void }) => {
  const { t } = useTranslation()
  const [submitError, setSubmitError] = useState<string | undefined>(undefined)
  const { trigger: createThing } = useCreateThing()

  const form = useAppForm<ThingFormData>({
    defaultValues: { name: undefined, kind: undefined },
    onSubmit: async ({ value }) => { /* call trigger, setSubmitError on failure */ },
  })

  const isFormValid = useStore(form.store, state => state.isValid)
  const isSubmitting = useStore(form.store, state => state.isSubmitting)

  return { form, submitError, isFormValid, isSubmitting }
}
```

- `useAppForm` from `@blocks/Form/useForm` is the one to use — it's `useRawAppForm` with
  the field components pre-bound. Plain `useForm` from the same module exists for forms that need
  no field components; prefer `useAppForm`.
- To pass data from `handleSubmit` into `onSubmit`, type it with `onSubmitMeta` and
  `useAppForm<Values, SubmitMeta>` rather than dropping to `useRawAppForm`.
- **Read form state with `useStore(form.store, selector)`**, selecting the narrowest slice
  (`isValid`, `isSubmitting`). Don't subscribe to the whole store.
- Return `{ form, …derived }` from the hook; the component stays presentational.
- **Form values must be plain data.** Rich class types in `useAppForm` values trigger TS2589
  "type instantiation is excessively deep" — use `NonRecursiveBigDecimal` rather than
  `BigDecimal`, and thread class instances as props instead of putting them in values.
- Form data keys often mirror the **wire shape** (`account_name`) because the values feed a
  mutation body directly. That's fine and intentional here.

## Rendering fields

`form.AppField` exposes the bound components as `field.Form*Field`:

```tsx
<form.AppField
  name='account_name'
  validators={{
    onSubmit: ({ value }) =>
      notEmpty(value) ? undefined : t('generalLedger:ChartOfAccountsForm.validation.account_name_required', 'Account name is required'),
  }}
>
  {field => (
    <field.FormTextField
      label={t('generalLedger:ChartOfAccountsForm.label.account_name', 'Account name')}
      placeholder={t('generalLedger:ChartOfAccountsForm.label.enter_account_name', 'Enter account name…')}
    />
  )}
</form.AppField>
```

Use `form.Field` (not `AppField`) only when rendering a control that has no `Form*Field` wrapper.

## The field components

| Component | For |
| --- | --- |
| `FormTextField` | single-line text |
| `FormTextAreaField` | multi-line text |
| `FormNumberField` | plain numbers |
| `FormNonRecursiveBigDecimalField` | money and any precise decimal |
| `FormDateField` | a date value |
| `FormDatePickerField` | a date with a picker popover |
| `FormCheckboxField` | a single boolean |
| `FormCheckboxGroupField` | any of N options as checkboxes (`CheckboxOption<T>[]`), as a `T[]` |
| `FormSwitchField` | a boolean rendered as a toggle |
| `FormRadioGroupField` | one of N options (`RadioOption<T>[]`) |
| `FormRadioGroupYesNoField` | the common yes/no pair |
| `FormChipGroupField` | one of N options as chips; `onSelect` fires on every press, for auto-advance |
| `FormSearchComboBoxField` | a server-searched pick (`{ value, label }`), optionally keeping typed text (`allowCreate`) |
| `FormFileUploadField` | uploaded files (`{ id, name }[]`); the caller injects `upload` |
| `BaseFormTextField` | building a new text-like field — wrap your own control as the `slot='input'` child |

All of them accept `CommonFormFieldProps`:

- `label` — **required and translated**. It's the accessible name, and when `showLabel` is false
  it becomes the `aria-label` rather than disappearing.
- `showLabel`, `inline`, `showFieldError`, `isReadOnly`, `className`.

Adding a new field type means adding the component to `src/components/blocks/Form/` **and** registering
it in the `createFormHook` `fieldComponents` map in `@blocks/Form/useForm` — it isn't
available on `field.` until then.

## Multi-step forms

A wizard keeps one form and gives each step its own `form.FormGroup`: the group's `onDynamic`
validator gates that step, and `onGroupSubmit` moves to the next one. `useStepNavigation`
(`@hooks/utils/navigation`) holds the step history for back navigation. Step bodies bound to a path chosen at runtime are
`withFieldGroup` components, so one step binds to any path whose value has its shape. Reference:
`UnifiedAskFormPage`, `UnifiedAskFormStep` and `useUnifiedAskFormNavigation`.

## Drafts

A form whose answers should outlive the page saves them with `useFormDraft` (`@blocks/Form/useFormDraft`).
It watches `form.store` for a new values object, so it also sees values set from outside a field
while ignoring touch, blur and validation updates, and it owns the saving: debounce, one request
in flight with the newest draft winning, nothing while a submit runs, and nothing for a form the
customer has not touched (`isDirty`), which is what makes a reset or a reopened draft send nothing.
Sending the same draft twice is fine; the endpoint replaces the whole draft each time.

```ts
const { schedule: scheduleDraft, flush: flushDraft } = useFormDraft({
  form,
  isEnabled: task.status === BusinessTaskStatus.Todo,
  toDraft: values => toTaskDraft(task.id, pages, values, transactionIds, pageHistory),
  save: saveDraft,
})
```

`toDraft` decides what is worth keeping and returns `null` while there is nothing yet; it belongs
with the feature, since only the feature knows what its endpoint accepts. When the draft also holds
state outside the values, such as the pages visited, the host calls `schedule()` when that state
changes. It goes through the same debounce and queue, and counts as a change even when `isDirty` is
false, so the host calls it only for a real change, never for the state it opened with
(`useUnifiedAskFormDraft` compares the page path with the last one saved). The hook never reports
failures: a draft is best effort, and the final submit is what the customer sees succeed or fail.

The host calls `flush()` before it leaves the form (close, skip, pick another) and navigates
straight away; the save finishes on its own. The hook deliberately does not save on unmount: SWR
tears its cache down in the provider's own cleanup, which runs before a child's, so a request
started from the form's unmount runs against a torn-down cache whenever the provider goes with it.

Reopening a draft partway through is a navigation question: pass the resume path to
`useStepNavigation`. The unified ask form resumes on the draft's saved page path while it is still
valid, which covers server-routed pages, and otherwise walks the path from the default values (see
`getDraftPath` in `UnifiedAskForm/utils/drafts.ts`).

## Validation

Per-field validators go in the `validators` prop, keyed by trigger (`onChange`, `onBlur`,
`onSubmit`). A validator returns a **translated message** on failure and `undefined` on success.

Shared validators live in `@utils/shared/form/validators`: `required`, `dateNotBefore`, `dateNotAfter`,
`dateNotInFuture`, `positiveAmount` and `amountRangeInOrder`. For string emptiness, use `notEmpty` from
`@utils/shared/string/notEmpty`.
Add new reusable rules there rather than inlining a second copy.

Because validators take the message as an argument, call them with `t()` at the call site —
that's what keeps the copy translatable.

## Errors and submission

Three distinct layers; don't collapse them:

| Layer | Renders through |
| --- | --- |
| field validation | the field component itself (`showFieldError`), via `FieldError` |
| an explicit field-level message from outside validation | the field's `errorText` prop |
| form-level API failure | `FormErrorBanner` (`@blocks/FormErrorBanner`) |

`FieldErrors` (`@blocks/Form/FieldErrors`) renders the first error of an array for cases
outside a bound field. `flattenValidationErrors` (`@utils/shared/form/errors`) collapses a TanStack
`ValidationErrorMap` into a string list.

Submit with `SubmitButton` (`@ui/Button/SubmitButton`), driving it from the derived store values:
`isPending={isSubmitting}`, `isDisabled={!isFormValid}`, plus `isError`/`errorMessage` and
optionally `withRetry` to turn it into a retry affordance. It supplies its own icon and pending
spinner — don't add either.

For the mutation itself, prefer a per-call `throwOnError: false` and a guard on the result over
`try`/`catch`; see [`src/hooks/api/SKILL.md`](../../../hooks/api/SKILL.md).

## Testing

Drive forms with the form fillers, addressing fields by their accessible label — which is exactly
why `label` is required:

```tsx
const FORM_DATA = [
  { kind: 'text', field: 'Account name', value: 'Operating Account' },
  { kind: 'comboBox', field: 'Account type', option: 'Credit Card' },
] satisfies readonly FillFormSpec[]

await filler.fill(FORM_DATA)
```

Assert on the **request body** the mutation sent via the MSW handler's `onRequest`, not on form
internals. Details in [`src/testUtils/SKILL.md`](../../../testUtils/SKILL.md).

## Related

- [`src/components/SKILL.md`](../../SKILL.md) — component layering
- [`src/components/ui/SKILL.md`](../../ui/SKILL.md) — the underlying `Input`, `Form`, `Button` primitives
- [`src/schemas/SKILL.md`](../../../schemas/SKILL.md) — `NonRecursiveBigDecimal`, mutation body shapes
- [`src/assets/locales/SKILL.md`](../../../assets/locales/SKILL.md) — translating labels and messages
