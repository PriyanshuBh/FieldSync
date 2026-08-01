import { z } from 'zod'

export const geoPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracy: z.number().nonnegative().optional(),
  capturedAt: z.coerce.date(),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const startDaySchema = z.object({
  location: geoPointSchema,
  tzOffsetMinutes: z.number().int().min(-840).max(840),
})

export const endDaySchema = z.object({ location: geoPointSchema })

export const createActivitySchema = z.object({
  leadId: z.string().regex(/^[0-9a-f]{24}$/i, 'must be a Mongo ObjectId'),
  notes: z.string().min(1).max(2000),
  location: geoPointSchema,
})

export const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'expected YYYY-MM')
export const dateSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'expected YYYY-MM-DD')

/** Flattens zod issues into serializable { path, message } rows for 400 responses. */
export function zodDetails(error: z.ZodError): { path: string; message: string }[] {
  return error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))
}
