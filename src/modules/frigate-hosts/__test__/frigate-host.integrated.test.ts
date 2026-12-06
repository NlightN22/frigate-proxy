import { FastifyInstance } from 'fastify';
import sinon from 'sinon';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { mockServices } from '../../../__test__/mocked.services';
import { testFriagteHostFormatted, testFrigateHostSchema } from '../../../__test__/test.schemas';
import { cleanAfterTest, httpResponseTest } from '../../../__test__/test.utils';
import buildServer from '../../../server';
import { logger } from '../../../utils/logger';
import prisma from '../../../utils/prisma';
import FrigateHostUpdater from '../frigatehost.updater';
import FrigateCamerasUpdater from '../frigate.cameras.updater';

async function createHost(fastify: FastifyInstance) {
    const createResponse = await fastify.inject({
        method: 'PUT',
        url: '/apiv1/frigate-hosts',
        payload: [
            {
                id: testFrigateHostSchema.id,
                name: testFrigateHostSchema.name,
                host: testFrigateHostSchema.host,
                enabled: testFrigateHostSchema.enabled
            }
        ]
    })
    httpResponseTest(createResponse, 201)
    return createResponse.json()
}

describe('Frigate-hosts integrated tests', () => {
    let hostData
    let fastify: FastifyInstance

    beforeAll(() => {
        mockServices(['frigateHostsService'])
        sinon.stub(FrigateHostUpdater, 'initialize')
        sinon.stub(FrigateCamerasUpdater, 'initialize')
        fastify = buildServer()
    })

    afterAll(async () => {
        await cleanAfterTest(fastify)
    })

    beforeEach(async () => {
        await prisma.frigateHost.deleteMany({})
        hostData = await createHost(fastify)
    })

    it('PUT host - create host with test database', async () => {
        expect(hostData[0].name).toBe(testFriagteHostFormatted.name)
        expect(hostData[0].host).toBe(testFriagteHostFormatted.host)
        expect(hostData[0].enabled).toBe(testFriagteHostFormatted.enabled)
    })

    it('GET host - create host and get hosts', async () => {
        const getResponse = await fastify.inject({
            method: 'GET',
            url: `/apiv1/frigate-hosts`,
        })

        httpResponseTest(getResponse, 200)

        const json = getResponse.json()
        logger.debug(`JSON: ${JSON.stringify(json)}`)

        expect(json).toMatchObject(hostData)
    })

    it('GET host - create host and get host by id', async () => {
        const getResponse = await fastify.inject({
            method: 'GET',
            url: `/apiv1/frigate-hosts/${hostData[0].id}`,
        })

        httpResponseTest(getResponse, 200)

        const json = getResponse.json()
        logger.debug(`JSON: ${JSON.stringify(json)}`)

        expect(json).toMatchObject(hostData[0])
    })

    it(' PUT host by id - create host by PUT and edit by ID with test database', async () => {
        expect(hostData[0].name).toBe(testFriagteHostFormatted.name)
        expect(hostData[0].host).toBe(testFriagteHostFormatted.host)
        expect(hostData[0].enabled).toBe(testFriagteHostFormatted.enabled)

        const editedHost = {
            ...hostData[0],
            enabled: false
        }

        const editResponse = await fastify.inject({
            method: 'PUT',
            url: `/apiv1/frigate-hosts/${editedHost.id}`,
            payload:
            {
                id: editedHost.id,
                name: editedHost.name,
                host: editedHost.host,
                enabled: editedHost.enabled
            }
        })

        httpResponseTest(editResponse, 201)

        const json = editResponse.json()

        expect(json.name).toBe(editedHost.name)
        expect(json.host).toBe(editedHost.host)
        expect(json.enabled).toBe(editedHost.enabled)
    })

    it(' DEL hosts - create host by PUT and DEL from DB with test database', async () => {
        expect(hostData[0].name).toBe(testFriagteHostFormatted.name)
        expect(hostData[0].host).toBe(testFriagteHostFormatted.host)
        expect(hostData[0].enabled).toBe(testFriagteHostFormatted.enabled)


        const delResponse = await fastify.inject({
            method: 'PUT',
            url: `/apiv1/frigate-hosts`,
            payload:
                [
                    {
                        id: hostData[0].id,
                        name: hostData[0].name,
                        host: hostData[0].host,
                        enabled: hostData[0].enabled
                    }
                ]
        })

        httpResponseTest(delResponse, 201)

        const json = delResponse.json()

        expect(json[0].name).toBe(hostData[0].name)
        expect(json[0].host).toBe(hostData[0].host)
        expect(json[0].enabled).toBe(hostData[0].enabled)
    })

    it(' DEL host by id - create host by PUT and DEL from DB with test database', async () => {
        expect(hostData[0].name).toBe(testFriagteHostFormatted.name)
        expect(hostData[0].host).toBe(testFriagteHostFormatted.host)
        expect(hostData[0].enabled).toBe(testFriagteHostFormatted.enabled)


        const delResponse = await fastify.inject({
            method: 'PUT',
            url: `/apiv1/frigate-hosts/${hostData[0].id}`,
            payload:
            {
                id: hostData[0].id,
                name: hostData[0].name,
                host: hostData[0].host,
                enabled: hostData[0].enabled
            }
        })

        httpResponseTest(delResponse, 201)

        const json = delResponse.json()

        expect(json.name).toBe(hostData[0].name)
        expect(json.host).toBe(hostData[0].host)
        expect(json.enabled).toBe(hostData[0].enabled)
    })
})
















