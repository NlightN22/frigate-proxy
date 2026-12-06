import { buildRefs } from "../../utils/zod.refs";
import { z } from "zod"

export const proxyWsParams = z.object({
    hostName: z.string()
})

export const proxyWsParamsSchema = z.looseObject({
    hostName: z.string().describe("Target hostname URL, e.g. localhost:4000"),
})

export const { $ref } = buildRefs({proxyWsParams: proxyWsParams})

export type ProxyWsParamsSchema = z.infer<typeof proxyWsParams>
