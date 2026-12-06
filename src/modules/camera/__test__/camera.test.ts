import Fastify, { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mockServices } from '../../../__test__/mocked.services';
import sinon from 'sinon';
import { cleanObjectByZodSchema, httpResponseTest } from '../../../__test__/test.utils';
import { responseCameraStateSchema } from '../camera.core.schema';
import { cameraRoutes } from '../camera.route';
import { responseCameraSchema } from '../camera.schema';
import { faker } from '@faker-js/faker';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

const testCameraSchema = {
    tags: [{
        value: faker.commerce.productName(),
        id: faker.database.mongodbObjectId(),
        createdAt: faker.date.anytime(),
        updatedAt: faker.date.anytime(),
        userId: faker.database.mongodbObjectId(),
    }],
    url: faker.internet.url(),
    name: faker.person.fullName(),
    id: faker.database.mongodbObjectId(),
    createdAt: faker.date.anytime(),
    updatedAt: faker.date.anytime(),
    frigateHostId: faker.database.mongodbObjectId(),
    rolesIDs: [faker.database.mongodbObjectId()],
    state: faker.datatype.boolean(),
    config: faker.getMetadata() as Record<string, any>,
    tagIds: [faker.database.mongodbObjectId()],
}

describe('Camera tests', () => {

    let fastify: FastifyInstance

    // Hook to run before each test: create fresh mocks
    beforeEach(() => {
        const mocks = mockServices();
        mocks.camerasService?.getAllCameras.resolves([testCameraSchema])
        mocks.camerasService?.getCamera.resolves(testCameraSchema);
        mocks.camerasService?.createCamera.resolves(testCameraSchema);
        mocks.camerasService?.editCamera.resolves(testCameraSchema);
        mocks.camerasService?.addTagToCamera.resolves(testCameraSchema);
        mocks.camerasService?.deleteCamera.resolves(testCameraSchema);
        mocks.camerasService?.deleteTagFromCamera.resolves(testCameraSchema);
        mocks.camerasService?.getCameraState.resolves(testCameraSchema);

        fastify = Fastify()
        fastify.setValidatorCompiler(validatorCompiler)
        fastify.setSerializerCompiler(serializerCompiler)
        fastify.register(cameraRoutes, { prefix: 'apiv1/cameras' })
    });

    // Hook to run after each test: restore stubbed functions
    afterEach(() => {
        sinon.restore()
    });

    it(' GET cameras - get cameras from mock', async () => {
        const response = await fastify.inject({
            method: 'GET',
            url: '/apiv1/cameras',
        })

        httpResponseTest(response)

        const jsonResponse = response.json()
        const cleanedTestCameraSchema = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject([cleanedTestCameraSchema])
    })

    it('GET camera by id', async () => {
        // Send GET request to retrieve camera by ID
        const response = await fastify.inject({
            method: 'GET',
            url: `/apiv1/cameras/${testCameraSchema.id}`,
        });

        httpResponseTest(response);
        const jsonResponse = response.json();
        const cleanedTestCamera = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject(cleanedTestCamera);
    });

    it('GET cameras by host id', async () => {
        // Send GET request with query parameters for pagination
        const response = await fastify.inject({
            method: 'GET',
            url: `/apiv1/cameras/host/${testCameraSchema.frigateHostId}?offset=0&limit=10`,
        });


        httpResponseTest(response);
        const jsonResponse = response.json();
        expect(Array.isArray(jsonResponse)).toBeTruthy();
        const cleanedTestCamera = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject([cleanedTestCamera]);
    });

    it('GET camera state', async () => {
        // Send GET request to retrieve camera state (unauthenticated)
        const response = await fastify.inject({
            method: 'GET',
            url: `/apiv1/cameras/${testCameraSchema.id}/state`,
        });

        httpResponseTest(response);
        const jsonResponse = response.json();
        const cleanedCameraState = cleanObjectByZodSchema(responseCameraStateSchema, testCameraSchema)
        expect(jsonResponse).toMatchObject(cleanedCameraState);
    });

    it('POST create camera', async () => {
        // Prepare payload according to createCameraSchema
        const payload = {
            url: testCameraSchema.url,
            name: testCameraSchema.name,
            frigateHostId: testCameraSchema.frigateHostId,
            config: testCameraSchema.config,
        };
        const response = await fastify.inject({
            method: 'POST',
            url: '/apiv1/cameras',
            payload,
        });


        httpResponseTest(response, 201)
        const jsonResponse = response.json();
        const cleanedTestCamera = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject(cleanedTestCamera);
    });

    it('POST create camera. Should return 400', async () => {
        // Prepare payload according to createCameraSchema
        const payload = {
            name: testCameraSchema.name,
            frigateHostId: testCameraSchema.frigateHostId,
            config: testCameraSchema.config,
        };
        const response = await fastify.inject({
            method: 'POST',
            url: '/apiv1/cameras',
            payload,
        });

        httpResponseTest(response, 400)
    });

    it('PUT update camera with url', async () => {
        const payload = {
            id: testCameraSchema.id,
            name: testCameraSchema.name,
            url: testCameraSchema.url,
        };
        const response = await fastify.inject({
            method: 'PUT',
            url: '/apiv1/cameras',
            payload,
        });

        httpResponseTest(response, 201)
        const jsonResponse = response.json();
        const cleanedTestCamera = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject(cleanedTestCamera);
    });

    it('PUT update camera without url, should return 400', async () => {
        const payload = {
            id: testCameraSchema.id,
            name: testCameraSchema.name,
        };
        const response = await fastify.inject({
            method: 'PUT',
            url: '/apiv1/cameras',
            payload,
        });

        httpResponseTest(response, 400)
    });

    it('PUT add tag to camera', async () => {
        const response = await fastify.inject({
            method: 'PUT',
            url: `/apiv1/cameras/${testCameraSchema.id}/tag/${testCameraSchema.tagIds[0]}`,
        });

        httpResponseTest(response, 201)
        const jsonResponse = response.json();
        const cleanedTestCamera = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject(cleanedTestCamera);
    });

    it('DELETE camera', async () => {
        // Send DELETE request to remove a camera
        const response = await fastify.inject({
            method: 'DELETE',
            url: `/apiv1/cameras/${testCameraSchema.id}`,
            // Admin authentication headers can be added here
        });

        httpResponseTest(response);
        const jsonResponse = response.json();
        const cleanedTestCamera = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject(cleanedTestCamera);
    });

    it('DELETE tag from camera', async () => {
        // Send DELETE request to remove a tag from a camera
        const response = await fastify.inject({
            method: 'DELETE',
            url: `/apiv1/cameras/${testCameraSchema.id}/tag/${testCameraSchema.tagIds[0]}`,
            // Admin authentication headers can be added here
        });

        httpResponseTest(response);
        const jsonResponse = response.json();
        const cleanedTestCamera = cleanObjectByZodSchema(responseCameraSchema, testCameraSchema);
        expect(jsonResponse).toMatchObject(cleanedTestCamera);
    });
})

