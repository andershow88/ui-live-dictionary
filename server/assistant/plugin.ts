import os from 'node:os'
import path from 'node:path'
import { loadEnv, type Plugin } from 'vite'
import { CONFIG_DIRECTORY } from './credentials.ts'
import { createAssistantMiddleware, type AssistantContext } from './handler.ts'
import { REQUESTS_DIRECTORY } from './requests.ts'
import { USAGE_FILE, fileLedger, memoryLedgers } from './usage.ts'

/**
 * The assistant's local server part: /api/assistant/* on the Vite dev server and on `vite preview`. It exists
 * so that the Anthropic API key stays out of the browser. A static build served by anything else has no
 * such endpoints, and the assistant page says so.
 *
 * Configuration (process environment, or .env.local, which is not committed):
 *   ASSISTANT_ENV_FILE  a dotenv file that holds ANTHROPIC_API_KEY, e.g. one shared with other tools
 *   ASSISTANT_MOCK=1    scripted answers instead of the API (automated tests). Nothing of the real
 *                       application is touched: the key file cannot be changed, pattern requests go to a
 *                       temporary folder instead of pattern-requests/, and the usage ledger is kept in
 *                       memory instead of the file in the configuration folder.
 *   ASSISTANT_REQUESTS_DIR  another folder for pattern requests (tests use one of their own)
 */
export function assistant(): Plugin {
  // Every request the server sends to the API is counted here (Assistant → Statistics): numbers only.
  const file = fileLedger(path.join(CONFIG_DIRECTORY, USAGE_FILE))
  const inMemory = memoryLedgers()
  let context: AssistantContext = { root: process.cwd(), requestsDirectory: path.join(process.cwd(), REQUESTS_DIRECTORY), envFile: undefined, configDirectory: CONFIG_DIRECTORY, mock: false, ledger: () => file }
  const middleware = createAssistantMiddleware(() => context)
  return {
    name: 'ui-live-dictionary:assistant',
    configResolved(config) {
      const env = loadEnv(config.mode, config.root, 'ASSISTANT_')
      const mock = (process.env.ASSISTANT_MOCK ?? env.ASSISTANT_MOCK) === '1'
      const requests = process.env.ASSISTANT_REQUESTS_DIR ?? env.ASSISTANT_REQUESTS_DIR
      context = {
        root: config.root,
        requestsDirectory: requests ? path.resolve(config.root, requests) : mock ? path.join(os.tmpdir(), 'ui-live-dictionary-assistant-mock', REQUESTS_DIRECTORY) : path.join(config.root, REQUESTS_DIRECTORY),
        envFile: process.env.ASSISTANT_ENV_FILE ?? env.ASSISTANT_ENV_FILE,
        configDirectory: CONFIG_DIRECTORY,
        mock,
        ledger: mock ? inMemory : () => file,
      }
    },
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}
