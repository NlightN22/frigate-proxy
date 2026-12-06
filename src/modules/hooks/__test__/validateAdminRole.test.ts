import { FastifyReply, FastifyRequest } from 'fastify';
import sinon, { SinonStub } from 'sinon';
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { mockServices } from '../../../__test__/mocked.services';

import { ErrorApp } from '../error.handler';
import { validateAdminRole } from '../validate.admin.role';

const adminRole = {
    id: '1234',
    key: '124235',
    value: 'admin',
    encrypted: false,
    description: 'Admin Role',
}

const mockedOIDPConfig = {
    clientId: 'testId',
    clientSecret: 'testSecret',
    clientUsername: 'testUsername',
    clientPassword: 'testPassword',
    clientURL: 'https://fake-oidc.com/',
}

describe('validateAdminRole tests', () => {

    // Hook to run before each test: create fresh mocks
    beforeEach(() => {
        const mocks = mockServices();
        mocks.configOIDPService?.getDecryptedOIDPConfig.resolves(mockedOIDPConfig);
        mocks.configService?.getAdminRole.resolves(adminRole);
    });

    // Hook to run after each test: restore stubbed functions
    afterEach(() => {
        sinon.restore()
    });

    it('should pass when user has admin role', async () => {

        const fakeRequest = { user: { roles: ['user', 'admin'] } } as FastifyRequest;
        const fakeReply = {
            code: sinon.stub().returnsThis(),
            send: sinon.stub()
        } as unknown as FastifyReply;

        await validateAdminRole(fakeRequest, fakeReply);
        expect((fakeReply.send as SinonStub).called, 'Reply.send should not be called when user has admin role').toBeFalsy();
    });

    it('should throw error when user is not provided', async () => {

        const fakeRequest = {} as FastifyRequest;
        const fakeReply = {
            code: sinon.stub().returnsThis(),
            send: sinon.stub()
        } as unknown as FastifyReply;

        try {
            await validateAdminRole(fakeRequest, fakeReply);
            expect.fail('Should have thrown error for missing user');
        } catch (err: any) {
            expect(err, 'Error should be instance of ErrorApp').toBeInstanceOf(ErrorApp);
            expect(err.message).toBe('User not provided to request');
        }
    });

    it('should throw error when roles are not provided', async () => {
        const fakeRequest = { user: {} } as FastifyRequest;
        const fakeReply = {
            code: sinon.stub().returnsThis(),
            send: sinon.stub()
        } as unknown as FastifyReply;

        try {
            await validateAdminRole(fakeRequest, fakeReply);
            expect.fail('Should have thrown error for missing roles');
        } catch (err: any) {
            expect(err, 'Error should be instance of ErrorApp').toBeInstanceOf(ErrorApp);
            expect(err.message).toBe('Roles not provided to request');
        }
    });

    it('should return 403 when user does not have admin role', async () => {
        const fakeRequest = { user: { roles: ['user'] } } as FastifyRequest;
        const fakeReply = {
            code: sinon.stub().returnsThis(),
            send: sinon.stub()
        } as unknown as FastifyReply;

        await validateAdminRole(fakeRequest, fakeReply);

        expect((fakeReply.code as SinonStub).calledWith(403), 'Reply.code should be called with 403').toBeTruthy();
        expect((fakeReply.send as SinonStub).calledWith({ error: 'Forbidden' }), 'Reply.send should be called with Forbidden error').toBeTruthy();
    });
})








