import { AskFormNextKind } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { range } from '@utils/shared/array/range'

import { choiceStep, fixtureId, makeUnifiedAskFormTask, page, seedsInFixtureYear, textStep, toPage } from '@fixtures/bookkeeping/unifiedAskFormTasks/utils'
import { FIXTURE_YEAR } from '@fixtures/constants/fixtureYear'

const review = { kind: AskFormNextKind.Submit, review: true } as const
const limit = 10

const loanFields = (id: string, name: string) => [
  textStep(`${id}_principal`, `${name} • Outstanding principal on December 31, ${FIXTURE_YEAR}`, { inputType: 'CURRENCY' }),
  textStep(`${id}_interest`, `${name} • Total interest paid in ${FIXTURE_YEAR}`, { inputType: 'CURRENCY' }),
]

const assetFields = (id: string, name: string) => [
  textStep(`${id}_cost`, `${name} • How much did you pay?`, { inputType: 'CURRENCY' }),
  textStep(`${id}_date`, `${name} • When did you purchase it?`, { inputType: 'DATE' }),
]

const additions = (kind: 'loan' | 'asset', summary: string) => {
  const more = (index: number, prompt: string) => choiceStep(`more_${index}`, prompt, [
    { value: 'yes', label: kind === 'loan' ? 'Yes, add a loan' : 'Yes, add an asset', next: toPage(`new_${index + 1}`) },
    { value: 'no', label: 'No, that’s everything' },
  ])
  const fields = kind === 'loan' ? loanFields : assetFields
  return [
    page('summary', [more(0, summary)], review),
    ...range(1, limit).map((index) => {
      const id = `new_${index}`
      return page(id, [
        textStep(`${id}_name`, kind === 'loan' ? 'Lender and loan description' : 'Asset name', { multiline: false }),
        ...fields(id, `{{answer.${id}_name.label}}`),
        ...index < limit ? [more(index, `Do you have another ${kind} to add?`)] : [],
      ], review)
    }),
  ]
}

const loans = `Do you have any loans or lines of credit to add for ${FIXTURE_YEAR}?`
const assets = `Do you have any vehicles, machinery or equipment to add for ${FIXTURE_YEAR}?`

export const yearEndTaskSeeds = seedsInFixtureYear({
  12: [
    makeUnifiedAskFormTask({
      id: fixtureId('ea01'),
      title: 'Review your business loans',
      question: loans,
      form: {
        entryPageId: 'ford',
        pages: [
          page('ford', loanFields('ford', 'Ford Credit • F-150 (4821)'), toPage('deere')),
          page('deere', loanFields('deere', 'John Deere Financial • Mower (6190)'), toPage('summary')),
          ...additions('loan', [
            `Loans on your books • December 31, ${FIXTURE_YEAR}`,
            'Ford Credit • F-150 (4821) — {{answer.ford_principal.label}}',
            'John Deere Financial • Mower (6190) — {{answer.deere_principal.label}}',
            '',
            loans,
          ].join('\n')),
        ],
      },
    }),
    makeUnifiedAskFormTask({
      id: fixtureId('ea02'),
      title: 'Review your business assets',
      question: assets,
      form: {
        entryPageId: 'truck',
        pages: [
          page('truck', assetFields('truck', '2022 Ford F-150'), toPage('summary')),
          ...additions('asset', `Assets on your books\n• 2022 Ford F-150\n• John Deere Z930M mower\n• Equipment trailer\n\n${assets}`),
        ],
      },
    }),
  ],
})
