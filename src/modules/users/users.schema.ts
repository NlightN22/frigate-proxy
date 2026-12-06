import { z } from "zod";
export const getUsersByRoleSchema = z.object({
    role: z.string().describe("Auth server role name"),
})


