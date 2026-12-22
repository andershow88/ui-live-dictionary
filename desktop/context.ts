import { stat } from 'node:fs/promises'
import path from 'node:path'
import { createAssistantMiddleware, type AssistantContext } from '../server/assistant/handler.ts'
import { MODELS_FILE, fileModels, memoryModelStores } from '../server/assistant/models.ts'
import { REQUESTS_DIRECTORY } from '../server/assistant/requests.ts'
import { USAGE_FILE, fileLedger, memoryLedgers } from '../server/assistant/usage.ts'
import type { AssistantMiddleware } from './bridge.ts'
import type { DesktopConfigStore } from './config.ts'
import { ORIGIN } from './origin.ts'

const exists = (file: string) => stat(file).then(
  () => true,
  () => false,
)

export interface DesktopAssistantOptions {
  /** ASSISTANT_MOCK=1: scripted answers, and nothing of the real application is touched. For automated tests. */
  mock: boolean
  /**
   * The configuration folder: the key saved through the settings, the user's list of models and the usage ledger live
   * here. The application passes CONFIG_DIRECTORY (server/assistant/credentials.ts), a test a temporary folder of its
   * own.
   */
  configDirectory: string
  /** The application's own data folder: pattern requests are kept here while no project folder is chosen. */
  dataDirectory: string
  /** In test mode: where pattern requests go instead (a folder of the test). */
  mockRequestsDirectory: string
  /** The slugs of the patterns this application was built with. */
  patterns: ReadonlySet<string>
  config: DesktopConfigStore
}

/** Where pattern requests are written, for the given choices. */
export function requestsDirectoryOf(options: DesktopAssistantOptions): string {
  if (options.mock) return options.mockRequestsDirectory
  const { projectFolder } = options.config.get()
  return path.join(projectFolder ?? options.dataDirectory, REQUESTS_DIRECTORY)
}

/**
 * The assistant's endpoints as the desktop application runs them: the same code as on the dev server
 * (server/assistant), with the application's own answers to the three things a project folder used to settle.
 *
 *   - The shared key file is the one chosen in the settings (the dev server reads ASSISTANT_ENV_FILE).
 *   - Pattern requests go into the chosen project folder, or into the application's data folder.
 *   - "The library already has this pattern" is answered by the list of patterns the application was built
 *     with and, when a project folder is chosen, by that folder too: it may be newer than the application.
 *
 * The key file, the list of models and the usage ledger stay where the dev server keeps them, so both offer the same
 * models and count into one ledger.
 */
export function desktopAssistant(options: DesktopAssistantOptions): AssistantMiddleware {
  const file = fileLedger(path.join(options.configDirectory, USAGE_FILE))
  const inMemory = memoryLedgers()
  const models = fileModels(path.join(options.configDirectory, MODELS_FILE))
  const modelsInMemory = memoryModelStores()
  const context = (): AssistantContext => {
    const { envFile, projectFolder } = options.config.get()
    return {
      root: projectFolder ?? options.dataDirectory,
      requestsDirectory: requestsDirectoryOf(options),
      envFile: options.mock ? undefined : envFile,
      configDirectory: options.configDirectory,
      mock: options.mock,
      ledger: options.mock ? inMemory : () => file,
      models: options.mock ? modelsInMemory : () => models,
      hasPattern: async (slug) => options.patterns.has(slug) || (!options.mock && !!projectFolder && (await exists(path.join(projectFolder, 'src', 'patterns', slug)))),
      desktop: { origin: ORIGIN },
    }
  }
  return createAssistantMiddleware(context)
}
