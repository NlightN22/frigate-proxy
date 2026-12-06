import { expect, it } from 'vitest'


import buildServer from '../server';
import { mockServices } from './mocked.services';
import sinon from 'sinon';


it('get `/healthcheck` route', async () => {
    mockServices()

    const fastify = buildServer()

    const response = await fastify.inject({
        method: "GET",
        url: '/healthcheck'
    })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ status: "OK" })
    sinon.restore()
}) 