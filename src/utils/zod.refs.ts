import { ZodType } from "zod"

/**
 * Named zod schemas for routes: `$ref('name')` returns the schema registered under that name.
 * Keeps route definitions readable and typed, validation itself is done by fastify-type-provider-zod.
 */
export function buildRefs<T extends Record<string, ZodType>>(schemas: T) {
    return { $ref: <K extends keyof T>(name: K): T[K] => schemas[name] }
}
