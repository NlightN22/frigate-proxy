import { z } from "zod";
import { buildRefs } from "../../utils/zod.refs";

export const tagSchema = z.object({
    id: z.string(),
    value: z.string(),
})

export const putTagSchema = z.object({
    id: z.string().optional(),
    value: z.string(),
})

export const tagsArraySchema = tagSchema.array()

export const getTagByIdSchema = z.object({
    id: z.string().describe("Tag ID"),
})


export type ResponseTagSchema = z.infer<typeof tagSchema>
export type ResponseTagsSchema = z.infer<typeof tagsArraySchema>
export type PutTagSchema = z.infer<typeof putTagSchema>

export const { $ref } = buildRefs({
    responseTagSchema: tagSchema,
    responseTagsSchema: tagsArraySchema,
    putTagSchema,
})