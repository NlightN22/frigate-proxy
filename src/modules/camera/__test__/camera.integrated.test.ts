import { faker } from '@faker-js/faker';
import { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { mockServices } from "../../../__test__/mocked.services";
import { cleanObjectByZodSchema, httpResponseTest, matchWOTimeFields, mockjJWTverify, sameObjectsFieldsTest } from "../../../__test__/test.utils";
import buildServer from "../../../server";
import prisma from "../../../utils/prisma";
import { responseCameraStateSchema } from "../camera.core.schema";
import { responseCameraSchema } from "../camera.schema";
import { MockedServices } from '../../../__test__/test.types';
import Sinon from 'sinon';

const testCameraSchema = {
    tags: [],
    url: faker.internet.url(),
    name: faker.person.fullName(),
    id: faker.database.mongodbObjectId(),
    createdAt: faker.date.anytime(),
    updatedAt: faker.date.anytime(),
    frigateHostId: faker.database.mongodbObjectId(),
    rolesIDs: [faker.database.mongodbObjectId()],
    state: null,
    config: null,
    tagIds: [faker.database.mongodbObjectId()],
    frigateHost: {},
    roles: [],
}

const dbCamera = {
    url: faker.internet.url(),
    name: faker.person.fullName(),
    id: faker.database.mongodbObjectId(),
    createdAt: faker.date.anytime(),
    updatedAt: faker.date.anytime(),
    frigateHostId: faker.database.mongodbObjectId(),
    rolesIDs: [faker.database.mongodbObjectId()],
    state: faker.datatype.boolean(),
    config: faker.getMetadata() as Record<string, any>,
    tagIds: [faker.database.mongodbObjectId()]
}

const adminJWTResponse = {
    sub: '12345',
    name: 'Test User',
    realm_access: { roles: ['admin'] }
}

const userJWTResponse = {
    sub: '12345',
    name: 'Test User',
    realm_access: { roles: ['user'] }
}

const mockedOIDPConfig = {
    clientId: 'testId',
    clientSecret: 'testSecret',
    clientUsername: 'testUsername',
    clientPassword: 'testPassword',
    clientURL: 'https://fake-oidc.com/',
}

const adminRole = {
    id: faker.database.mongodbObjectId(),
    key: faker.database.mongodbObjectId(),
    value: 'admin',
    encrypted: false,
    description: faker.book.genre(),
}

describe('Camera integrated tests', () => {
    let fastify: FastifyInstance
    let mocks: MockedServices
    let jwtmock: Sinon.SinonStub<any[], any>

    beforeAll(() => {
        mocks = mockServices(['camerasService'])
        fastify = buildServer()
        mocks.configService?.getAdminRole.resolves(adminRole)
    })

    beforeEach(async () => {
        await prisma.camera.create({
            data: dbCamera
        })

        jwtmock = mockjJWTverify(adminJWTResponse)
        mocks.configOIDPService?.getDecryptedOIDPConfig.resolves(mockedOIDPConfig);
    })

    afterEach(async () => {
        await prisma.camera.deleteMany({})
        jwtmock.restore()
    })

    it('POST create camera', async () => {
        const postCameraResponse = await fastify.inject({
            method: 'POST',
            url: '/apiv1/cameras',
            payload: {
                name: testCameraSchema.name,
                url: testCameraSchema.url,
            },
            headers: { authorization: 'Bearer valid_token' },
        })
        const postCameraResponseJson = postCameraResponse.json()
        httpResponseTest(postCameraResponse, 201)
        expect(postCameraResponseJson.name).toBe(testCameraSchema.name)
        expect(postCameraResponseJson.url).toBe(testCameraSchema.url)
        const cleanedCameraResponse = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema)
        sameObjectsFieldsTest(postCameraResponseJson, cleanedCameraResponse)
    })

    it('GET cameras, admin user', async () => {
        const response = await fastify.inject({
            method: 'GET',
            url: '/apiv1/cameras',
            headers: { authorization: 'Bearer valid_token' },
        })

        httpResponseTest(response)
        const firstElement = response.json()[0]
        const cleanedCamera = cleanObjectByZodSchema(responseCameraSchema, dbCamera)
        matchWOTimeFields(firstElement, cleanedCamera)
    })

    it('GET cameras, not admin user, should return empty list', async () => {
        jwtmock.restore()
        jwtmock = mockjJWTverify(userJWTResponse)
        const response = await fastify.inject({
            method: 'GET',
            url: '/apiv1/cameras',
            headers: { authorization: 'Bearer valid_token' },
        })
        httpResponseTest(response)
        expect(response.json().length === 0).toBeTruthy()
    })

    it('GET camera by id', async () => {
        const response = await fastify.inject({
            method: 'GET',
            url: `/apiv1/cameras/${dbCamera.id}`,
            headers: { authorization: 'Bearer valid_token' },
        })

        httpResponseTest(response)
        const cleanedCamera = cleanObjectByZodSchema(responseCameraSchema, dbCamera)
        matchWOTimeFields(response.json(), cleanedCamera)
    })

    it('GET cameras by host id', async () => {
        const response = await fastify.inject({
            method: 'GET',
            url: `/apiv1/cameras/host/${dbCamera.frigateHostId}`,
            headers: { authorization: 'Bearer valid_token' },
        })

        httpResponseTest(response)
        const firstElement = response.json()[0]
        const cleanedCamera = cleanObjectByZodSchema(responseCameraSchema, dbCamera)
        matchWOTimeFields(firstElement, cleanedCamera)
    })

    it('GET camera state', async () => {
        const response = await fastify.inject({
            method: 'GET',
            url: `/apiv1/cameras/${dbCamera.id}/state`,
        })

        httpResponseTest(response)
        const cleanedCamera = cleanObjectByZodSchema(responseCameraStateSchema, dbCamera)
        matchWOTimeFields(response.json(), cleanedCamera)
    })

    it('POST create camera. Should return 400', async () => {
        const payload = {
            name: testCameraSchema.name,
            frigateHostId: testCameraSchema.frigateHostId,
            config: testCameraSchema.config,
        };

        const response = await fastify.inject({
            method: 'POST',
            url: '/apiv1/cameras',
            payload,
            headers: { authorization: 'Bearer valid_token' },
        });

        httpResponseTest(response, 400)
    })

    it('PUT update camera with url', async () => {
        const payload = {
            id: dbCamera.id,
            name: dbCamera.name,
            url: dbCamera.url,
        };
        const response = await fastify.inject({
            method: 'PUT',
            url: '/apiv1/cameras',
            payload,
            headers: { authorization: 'Bearer valid_token' },
        });

        if (response.statusCode !== 201) {
            console.log('response', response.body)
        }

        httpResponseTest(response, 201)
        const responseJson = response.json()
        expect(responseJson.id).toBe(dbCamera.id)
        expect(responseJson.name).toBe(dbCamera.name)
        expect(responseJson.url).toBe(dbCamera.url)
    })

    it('PUT update camera with host, should return 400', async () => {
        const payload = {
            id: testCameraSchema.id,
            name: testCameraSchema.name,
            frigateHostId: testCameraSchema.frigateHostId,
        };
        const response = await fastify.inject({
            method: 'PUT',
            url: '/apiv1/cameras',
            payload,
            headers: { authorization: 'Bearer valid_token' },
        });

        if (response.statusCode != 400) {
            console.log('response', response.body)
        }

        httpResponseTest(response, 400)
    });

    it('PUT add tag to camera', async () => {
        const response = await fastify.inject({
            method: 'PUT',
            url: `/apiv1/cameras/${dbCamera.id}/tag/${dbCamera.tagIds[0]}`,
            headers: { authorization: 'Bearer valid_token' },
        });

        httpResponseTest(response, 201)
        const cleanedCamera = cleanObjectByZodSchema(responseCameraStateSchema, dbCamera)
        matchWOTimeFields(response.json(), cleanedCamera)
    })


    it('DELETE camera', async () => {
        const response = await fastify.inject({
            method: 'DELETE',
            url: `/apiv1/cameras/${dbCamera.id}`,
            headers: { authorization: 'Bearer valid_token' },
        })

        httpResponseTest(response)
        const cleanedCamera = cleanObjectByZodSchema(responseCameraSchema, dbCamera)
        matchWOTimeFields(response.json(), cleanedCamera)
    })

    it('DELETE camera, by user, should return 403', async () => {
        jwtmock.restore()
        jwtmock = mockjJWTverify(userJWTResponse)
        const response = await fastify.inject({
            method: 'DELETE',
            url: `/apiv1/cameras/${dbCamera.id}`,
            headers: { authorization: 'Bearer valid_token' },
        })

        httpResponseTest(response, 403)
        expect(response.json()).toMatchObject({"error":"Forbidden"})
    })

    it('DELETE tag from camera', async () => {
        const response = await fastify.inject({
            method: 'DELETE',
            url: `/apiv1/cameras/${dbCamera.id}/tag/${dbCamera.tagIds[0]}`,
            headers: { authorization: 'Bearer valid_token' },
        });

        httpResponseTest(response)
        const cleanedCamera = cleanObjectByZodSchema(responseCameraStateSchema, dbCamera)
        matchWOTimeFields(response.json(), cleanedCamera)
    })
})