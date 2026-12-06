import { buildRefs } from "../../utils/zod.refs";
import { z } from "zod"

export const proxyParams = z.object({
    hostName: z.string()
})

export const proxyParamschema = z.looseObject({
    hostName: z.string().describe("Target hostname URL, e.g. localhost:4000"),
})


export const { $ref } = buildRefs({ proxyParams })

export type ProxyParamsSchema = z.infer<typeof proxyParams>