/**
 * Builds a WhatsApp `wa.me` deep-link URL.
 *
 * @param phoneNumber - The recipient's phone number. Any characters that are
 *   not digits or a leading `+` are stripped before the URL is constructed.
 * @param message - The pre-filled message text. It is URL-encoded before being
 *   appended as the `text` query parameter.
 * @returns A URL of the form `https://wa.me/{phoneNumber}?text={encoded}`
 *
 * This is a pure function with no side effects.
 */
export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  // Strip everything except digits and a leading `+`
  const cleaned = phoneNumber.replace(/(?!^\+)[^\d]/g, '')
  const encoded = encodeURIComponent(message)
  return `https://wa.me/${cleaned}?text=${encoded}`
}
