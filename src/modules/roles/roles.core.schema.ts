import { z } from "zod";

// Kept apart from roles.schema.ts to avoid a circular import with camera.schema.ts
export const responseCoreSchema = z.object({
    id: z.string(),
    name: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
})
export const responseRoleSchema = responseCoreSchema
