/**
 * Simple in-memory captcha validation
 * In production, use hCaptcha or reCAPTCHA with server-side verification
 */

// Store active captcha sessions (in production, use Redis)
const captchaSessions = new Map<string, { answer: number; createdAt: number }>()

const CAPTCHA_EXPIRY_MS = 5 * 60 * 1000 // 5 minutes

export function generateCaptcha() {
  const num1 = Math.floor(Math.random() * 10) + 1
  const num2 = Math.floor(Math.random() * 10) + 1
  const answer = num1 + num2
  const sessionId = Math.random().toString(36).substring(2, 15)

  // Clean old sessions
  for (const [id, session] of captchaSessions.entries()) {
    if (Date.now() - session.createdAt > CAPTCHA_EXPIRY_MS) {
      captchaSessions.delete(id)
    }
  }

  // Store new session
  captchaSessions.set(sessionId, { answer, createdAt: Date.now() })

  return {
    sessionId,
    question: `${num1} + ${num2} = ?`,
    num1,
    num2,
  }
}

export function verifyCaptcha(sessionId: string, userAnswer: number): boolean {
  const session = captchaSessions.get(sessionId)
  if (!session) return false

  // Check expiry
  if (Date.now() - session.createdAt > CAPTCHA_EXPIRY_MS) {
    captchaSessions.delete(sessionId)
    return false
  }

  // Verify answer
  const isCorrect = session.answer === userAnswer
  if (isCorrect) {
    captchaSessions.delete(sessionId) // Delete after use
  }

  return isCorrect
}
