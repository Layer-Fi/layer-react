// i18next-pseudo is pinned to 2.1.0, which ships no typings; 2.2.x adds them but depends on a vulnerable i18next ^19.
declare module 'i18next-pseudo' {
  import { type PostProcessorModule } from 'i18next'

  type PseudoOptions = {
    enabled?: boolean
    languageToPseudo?: string
    letterMultiplier?: number
    letters?: Record<string, string>
    repeatedLetters?: ReadonlyArray<string>
    wrapped?: boolean
  }

  class Pseudo implements PostProcessorModule {
    constructor(options?: PseudoOptions)
    name: string
    type: 'postProcessor'
    process: PostProcessorModule['process']
    configurePseudo(options: PseudoOptions): void
  }

  export default Pseudo
}
