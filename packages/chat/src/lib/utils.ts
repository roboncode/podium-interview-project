import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates a UUID v4 string for use as thread IDs, message IDs, etc.
 */
export function generateId(): string {
  return crypto.randomUUID()
}
