# Cypress API Test Automation

[![Lint](https://github.com/olivdavid19/cypress-api-automation/actions/workflows/lint.yml/badge.svg)](https://github.com/olivdavid19/cypress-api-automation/actions/workflows/lint.yml)

API tests for the [GoRest](https://gorest.co.in/) public REST API, written with Cypress.

## What's covered

| Endpoint | Scenarios |
|---|---|
| `GET /todos` | default page size, `per_page` of 1, 100 and 101, status filter, JSON schema, unknown endpoint, invalid id |
| `GET /todos?user_id=` and `GET /users/:id/todos` | returns only the todo of a freshly created user |
| `POST /users/:id/todos` | create, missing token |
| `POST /todos` | empty body returns every missing field |
| `PUT /todos/:id` | update, missing token leaves the todo unchanged |
| `DELETE /todos/:id` | delete, missing token leaves the todo in place, invalid id |

## Test design

- **Independent tests.** Each test creates its own user (and todo) with Faker and deletes the user afterwards. No shared data, no test order.
- **Requests in one place.** Custom commands in [`cypress/support/commands.js`](cypress/support/commands.js) wrap every endpoint; specs only hold scenarios and assertions.
- **Negative auth tests check the data, not only the status code.** GoRest answers unauthenticated writes on existing todos with `404` instead of `401`, so these tests accept either status and then confirm the todo did not change.
- **No brittle assertions.** Validation errors are checked by field, not by position in the response.
- **Fails loudly.** The run stops with a clear error if no token is configured.

## Run locally

You need Node.js 22+ (see `.nvmrc`) and a free GoRest token from https://gorest.co.in/consumer/login.

```bash
npm ci
cp cypress.example.env.json cypress.env.json   # then add your token as ACCESS_TOKEN
npm test                                       # headless run
npm run cy:open                                # Cypress UI
npm run lint                                   # ESLint
```

## CI

- **Lint** runs on every push to `main` and on every pull request. It needs no token.
- **API tests** run on demand (Actions → API tests → Run workflow), because they write to the live GoRest API. They read the token from the `GOREST_TOKEN` repository secret.
