import { translate } from '@/i18n/core'

/** Copies text using the async Clipboard API with a textarea fallback for older browsers. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    return false
  }
}

/** Saves data as a JSON file. Returns the size of the file in bytes. */
export function downloadJson(filename: string, data: unknown): number {
  return downloadText(filename, JSON.stringify(data, null, 2), 'application/json')
}

/** Saves a text as a file through the browser's download. Returns the size of the file in bytes. */
export function downloadText(filename: string, text: string, type: string): number {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return blob.size
}

export function readJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error(translate('The file is larger than 5 MB.')))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(translate('The file could not be read.')))
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)))
      } catch {
        reject(new Error(translate('The file is not valid JSON.')))
      }
    }
    reader.readAsText(file)
  })
}
