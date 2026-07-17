import { neon } from '@neondatabase/serverless'

const clean = (value: unknown, max = 1500) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const number = (value: unknown, min: number, max: number) => {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : null
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' })
  if (!process.env.DATABASE_URL) return res.status(503).json({ error: 'Base de datos no configurada' })
  const body = req.body || {}
  const overall = number(body.overallRating, 1, 5)
  const quality = number(body.qualityRating, 1, 5)
  const communication = number(body.communicationRating, 1, 5)
  const speed = number(body.speedRating, 1, 5)
  const nps = number(body.nps, 0, 10)
  if (!clean(body.relationship, 80) || !clean(body.bestPart) || [overall, quality, communication, speed, nps].includes(null)) {
    return res.status(400).json({ error: 'Revisa los campos requeridos' })
  }
  const sql = neon(process.env.DATABASE_URL)
  await sql`INSERT INTO survey_responses
    (respondent_name, respondent_email, relationship, overall_rating, quality_rating, communication_rating, speed_rating, nps, best_part, improve, next_service, testimonial_consent)
    VALUES (${clean(body.name, 100) || null}, ${clean(body.email, 180) || null}, ${clean(body.relationship, 80)}, ${overall}, ${quality}, ${communication}, ${speed}, ${nps}, ${clean(body.bestPart)}, ${clean(body.improve)}, ${clean(body.nextService, 500)}, ${Boolean(body.testimonialConsent)})`
  return res.status(201).json({ ok: true })
}
