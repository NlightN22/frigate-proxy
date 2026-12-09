# Proxy Frigate features
Work with multiple Frigate hosts.
Native downloading of recordings.
Simple search for recordings.
Based on the roles that you have defined in OIDP (OpenID provider), you can grant access to the cameras on the client in the Access section.

## How it works
I created frigate-proxy server witch proxy requests frigate servers API.
Proxy API at http://your-backend.com:4000/documentation

## Installation
* Installing and configuring the keycloak authorization server
* Create keycloak client for frigate-proxy server. You can test them on https://www.keycloak.org/app/
* Create keycloack user for frigate-proxy server.
* Grant access to the keycloack user for viewing keycloak roles. Role named - 'view-roles'
* You can check access to the roles by POST query to https://your.keycloack.server:8443/admin/realms/frigate-realm/roles, with an access token, of course.
* Create users and assing roles for them at keycloak
* Assing admin role to admin user
* Create folder /opt/frigate
* Download files from [example folder](https://github.com/NlightN22/frigate-proxy/tree/master/example) to /opt/frigate
* Rename `example.docker-compose.yml` to `docker-compose.yml`.
* Define your parameters in the compose file. It has comments and predefined parameters.
* Check the compose config:
```bash 
docker compose config
``` 
* Run containers:
```bash
docker compose up -d
```

## First start: OIDP settings
On an empty database the backend logs this warning and keeps running:
```
warn: ConfigService getOIDPConfig: Invalid prisma.appSettings.findUniqueOrThrow() invocation ... Expected a record, found none.
warn: OIDPService cannot set request config: undefined
```
This is expected: the OIDP (Keycloak) connection is not stored in `.env`, it is stored in the database (collection `AppSettings`) and is entered once in the web client (Settings page, as an admin user). There is no seed step. The keys are:

| Key | Meaning |
|---|---|
| `oidpRealmUrl` | Realm URL, for example `https://keycloak.example.com:8443/realms/frigate-realm` |
| `oidpClientId` / `oidpClientSecret` | Keycloak client of the frigate-proxy server |
| `oidpClientUsername` / `oidpClientPassword` | Keycloak user with the `view-roles` role |
| `adminRole` | Name of the admin role; it can be saved only after all OIDP keys are set |

Secrets are stored encrypted with `ENCRYPTION_KEY`; do not change that key afterwards. The warning disappears after the settings are saved.

## Environment variables in docker-compose.yml:
### necessary:
```yml
SERVER: http://0.0.0.0:4000 # FQDN or IP
DATABASE_URL: "mongodb://username:password@localhost:27017/database-name?retryWrites=true&w=majority&authSource=admin" # Mongo DB at replica set mode
ENCRYPTION_KEY: "YOUR_SUPER_SECRET_KEY_FOR_ENCRYPTED_SETTINGS" # for saving and reading encrypt settings in DB
```
### optional:
```yml
LOG_LEVEL: debug
RATE_LIMIT: 100 # optional, requests rate limit per TIME_WINDOW, default 1000
TIME_WINDOW: 60000 # optional, requsts time window, default 60000
```
log levels: 
* error: 0,
* warn: 1,
* info: 2,
* http: 3,
* verbose: 4,
* debug: 5,
* silly: 6

### Additional information for Proxmox
If you want to use proxmox you must pass through your devices to the LXC container.
Example of an LXC container in the [example folder](https://github.com/NlightN22/frigate-proxy/tree/master/example).
More information can be read in the [frigate discussion](https://github.com/blakeblackshear/frigate/discussions/5773).

### Thanks to
* [Frigate](https://github.com/blakeblackshear/frigate) backend and frontend nvr server.
* [Keycloak](https://github.com/keycloak/keycloak) Open Source Identity and Access Management solution for modern Applications and Services.

### How to build with your features:
Requirements: Node.js 22.13+ or 24 (LTS), yarn 1, MongoDB 7 in replica set mode.
* Download the project.
* Install packages: `yarn`
* Generate the Prisma client: `yarn prisma generate`
* Build the project: `yarn build`
* Create a `.env` file with all neccessary environments.
* Run in production mode: `yarn prod` or in development mode: `yarn dev`
* Lint: `yarn lint`
* Tests (vitest; need a MongoDB replica set, connection from `.env.test`, override with the `DATABASE_URL` environment variable): `yarn test`

Notes:
* Prisma is pinned to 6.x: Prisma 7 does not support MongoDB yet. Update it when MongoDB support is released.
* The Docker image is based on `node:24-alpine`.
