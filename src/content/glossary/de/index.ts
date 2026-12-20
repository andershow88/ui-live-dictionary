import type { GlossaryTranslations } from '../types'
import animation from './animation'
import visual from './visual'
import development from './development'
import performance from './performance'
import interaction from './interaction'

/**
 * German texts of the glossary, one file per English content file. A chunk of its own, loaded only when the
 * application is German (see ../localize.ts).
 */
const translations: GlossaryTranslations = { ...animation, ...visual, ...development, ...performance, ...interaction }

export default translations
