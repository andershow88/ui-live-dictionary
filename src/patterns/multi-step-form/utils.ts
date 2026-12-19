export type FormData = {
  name: string
  email: string
  workspace: string
  size: string
  invites: string
}

export type FormErrors = Partial<Record<keyof FormData, string>>

export const EMPTY: FormData = { name: '', email: '', workspace: '', size: '', invites: '' }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Splits a free-form list of addresses on commas, semicolons, spaces and line breaks. */
export function parseInvites(value: string): string[] {
  return value
    .split(/[\s,;]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)
}

/** Validates the fields that belong to one step (0 Account, 1 Workspace, 2 Invite, 3 Review). */
export function validateStep(step: number, data: FormData): FormErrors {
  const errors: FormErrors = {}
  if (step === 0) {
    if (data.name.trim().length < 2) errors.name = 'Enter your full name.'
    if (!data.email.trim()) errors.email = 'Enter your work email.'
    else if (!EMAIL.test(data.email.trim())) errors.email = 'Enter a valid email address, like name@company.com.'
  }
  if (step === 1) {
    if (data.workspace.trim().length < 3) errors.workspace = 'Choose a workspace name with at least 3 characters.'
    if (!data.size) errors.size = 'Select the size of your team.'
  }
  if (step === 2) {
    const bad = parseInvites(data.invites).filter((entry) => !EMAIL.test(entry))
    if (bad.length) errors.invites = `“${bad[0]}” is not a valid email address.`
  }
  return errors
}

/** First field key with an error, in visual order. */
export function firstInvalid(errors: FormErrors): keyof FormData | null {
  const order: Array<keyof FormData> = ['name', 'email', 'workspace', 'size', 'invites']
  return order.find((key) => errors[key]) ?? null
}
