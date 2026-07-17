import { neon } from '@neondatabase/serverless'
const csv = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`
export default async function handler(req: any, res: any) {
  const key = String(req.query?.key || req.headers['x-admin-key'] || '')
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) return res.status(401).json({ error: 'No autorizado' })
  if (!process.env.DATABASE_URL) return res.status(503).json({ error: 'Base de datos no configurada' })
  const sql = neon(process.env.DATABASE_URL)
  const rows = await sql`SELECT * FROM survey_responses ORDER BY created_at DESC`
  const headers = ['id','created_at','respondent_name','respondent_email','relationship','overall_rating','quality_rating','communication_rating','speed_rating','nps','best_part','improve','next_service','testimonial_consent']
  const output = [headers.join(','), ...rows.map(row => headers.map(h => csv(row[h])).join(','))].join('\n')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="featherstone-survey.csv"')
  return res.status(200).send('\ufeff' + output)
}
