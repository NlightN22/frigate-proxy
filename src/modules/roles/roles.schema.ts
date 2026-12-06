import { z } from "zod";
import { buildRefs } from "../../utils/zod.refs";
import { responseCamerasSchema } from "../camera/camera.schema";
import { responseCoreSchema, responseRoleSchema } from "./roles.core.schema";

export { responseRoleSchema }

const cameraSchema = z.object({
    id: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
    name: z.string(),
    url: z.string().nullable(),
    frigateHostId: z.string().nullable(),
    rolesIDs: z.array(z.string()),
    state: z.boolean().nullable(),
});

const missingRoleSchema = z.object({
    id: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
    name: z.string(),
    cameraIDs: z.array(z.string()),
    cameras: z.array(cameraSchema),
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- used for the type below
const missingRolesSchema = z.array(missingRoleSchema);

export const getRoleByIdSchema = z.object({
    id: z.string().describe("Role ID"),
})

const rolesCore = {
    id: z.string(),
    name: z.string(),
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- used for the type below
const roleCoreObject = z.object(rolesCore)

export const addRoleCamerasSchema = z.object({
    cameraIDs: z.string().array()
})
export const deleteRoleCamerasSchema = addRoleCamerasSchema


export const responseRolesAndCamerasSchema = responseCoreSchema.merge(z.object({
    cameras: responseCamerasSchema
}))

const responseRolesSchema = z.array(responseRoleSchema)

export type RoleCoreSchema = z.infer<typeof roleCoreObject>
export type ResponseRoleSchema = z.infer<typeof responseRolesAndCamerasSchema>
export type AddRoleCamerasSchema = z.infer<typeof addRoleCamerasSchema>
export type DeleteRoleCamerasSchema = z.infer<typeof deleteRoleCamerasSchema>
export type MissingRolesSchema = z.infer<typeof missingRolesSchema>
export type ResponseRolesSchema = z.infer<typeof responseRolesSchema>

export const { $ref } = buildRefs({
    responseRoleSchema,
    responseRolesAndCamerasSchema,
    addRoleCamerasSchema,
    deleteRoleCamerasSchema,
    responseRolesSchema,
})