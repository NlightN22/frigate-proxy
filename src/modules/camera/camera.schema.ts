import { buildRefs } from "../../utils/zod.refs";
import { z } from "zod";
import { responseHostSchema } from "../frigate-hosts/frigate-hosts.schema";
import { responseRoleSchema } from "../roles/roles.core.schema";
import { responseCameraCoreSchema, responseCameraStateSchema } from "./camera.core.schema";
import { tagsArraySchema } from "../tag/tag.schema";

export const getByHostIdSchema = z.object({
    id: z.string().describe("Host ID"),
})

export const putByTagIdSchema = z.object({
    id: z.string().describe("Camera ID"),
    tagId: z.string().describe("Tag ID"),
})

export const deleteByTagIdSchema = z.object({
    id: z.string().describe("Camera ID"),
    tagId: z.string().describe("Tag ID"),
})

export const getByCameraIdSchema = z.object({
    id: z.string().describe("Camera ID"),
})

export const getCamerasQuerySchema = z.object({
    name: z.string().describe("Search by camera name").optional(),
    frigateHostId: z.string().describe("Search by frigate host id").optional(),
    tagIds: z.preprocess((v) => v === undefined ? undefined : Array.isArray(v) ? v : [v], z.array(z.string())).describe("Tag ids for filtering").optional(),
    offset: z.coerce.number().min(0).describe("Pagination offset").optional(),
    limit: z.coerce.number().min(1).describe("Pagination limit").optional(),
})


export const getCamerasByHosQuerySchema = z.object({
    offset: z.coerce.number().min(0).describe("Pagination offset").optional(),
    limit: z.coerce.number().min(1).describe("Pagination limit").optional(),
})

export const responseCameraSchema = responseCameraCoreSchema.merge(z.object({
    frigateHost: responseHostSchema.nullish(),
    roles: responseRoleSchema.array().nullish(),
    tags: tagsArraySchema.nullish(),
}))

export const responseCamerasSchema = responseCameraSchema.array()

/**
 * Without set frigate host create camera only for live view.
 */
export const createCameraSchema = z.object({
    name: z.string(),
    url: z.string().url()
})

export const updateCameraSchema = z.object({
    id: z.string(),
    name: z.string(),
    url: z.string().url(),
})



export type CreateCameraSchema = z.infer<typeof createCameraSchema>
export type ResponseCameraSchema = z.infer<typeof responseCameraSchema>
export type ResponseCamerasSchema = z.infer<typeof responseCamerasSchema>
export type UpdateCameraSchema = z.infer<typeof updateCameraSchema>

export const { $ref } = buildRefs({
    createCameraSchema,
    responseCameraSchema,
    responseCameraStateSchema,
    responseCamerasSchema,
    updateCameraSchema,
})