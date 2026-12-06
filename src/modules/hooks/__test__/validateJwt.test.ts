import Fastify, { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import sinon from 'sinon';
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mockServices } from '../../../__test__/mocked.services';
import { validateJwt } from '../jwks-rsa.prehandler';
import { mockjJWTverify } from '../../../__test__/test.utils';

const mockedOIDPConfig = {
    clientId: 'testId',
    clientSecret: 'testSecret',
    clientUsername: 'testUsername',
    clientPassword: 'testPassword',
    clientURL: 'https://fake-oidc.com/',
}

const testJWTResponse = {
    sub: '12345',
    name: 'Test User',
    realm_access: { roles: ['admin'] }
}

let lastRequest: FastifyRequest;

const createTestServer = (): FastifyInstance => {
    const fastify = Fastify();

    fastify.addHook('preValidation', async (request, reply) => {
        await validateJwt(request, reply);
        lastRequest = request;
    });

    fastify.get('/test', async (req: FastifyRequest, rep: FastifyReply) => {
        return { message: 'Test route works' };
    });

    return fastify;
};

describe('validateJwt tests', () => {

    const fastify = createTestServer()

    // Hook to run before each test: create fresh mocks
    beforeEach(() => {
        const mocks = mockServices();
        mocks.configOIDPService?.getDecryptedOIDPConfig.resolves(mockedOIDPConfig);
    });

    // Hook to run after each test: restore stubbed functions
    afterEach(() => {
        sinon.restore()
    });


    it('should pass with a valid token', async () => {

        mockjJWTverify(testJWTResponse)

        const response = await fastify.inject({
            method: 'GET',
            url: '/test',
            headers: { authorization: 'Bearer valid_token' }
        });

        expect(response.statusCode, 'Should pass validation').toBe(200);
        expect(lastRequest?.user, 'User should be set in request').toBeTruthy();
        expect(lastRequest?.user?.id).toBe(testJWTResponse.sub);
        expect(lastRequest?.user?.name).toBe(testJWTResponse.name);
        expect(lastRequest?.user?.roles).toEqual(testJWTResponse.realm_access.roles);
    });

    it('should return 401 when token is missing', async () => {
        const fastify = createTestServer();

        const response = await fastify.inject({
            method: 'GET',
            url: '/test',
            headers: {} // No Authorization header
        });

        expect(response.statusCode, 'Should return 401 when no token is provided').toBe(401);
    });

    it('should return 401 when token is invalid', async () => {
        const fastify = createTestServer();

        mockjJWTverify(testJWTResponse, true)

        const response = await fastify.inject({
            method: 'GET',
            url: '/test',
            headers: { authorization: 'Bearer invalid_token' }
        });

        expect(response.statusCode, 'Should return 401 when token is invalid').toBe(401);
    });
})




