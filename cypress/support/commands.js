import { newTodo, newUser } from './factories'

// Every request goes through here: auth header on by default, never fail on status
// so tests can assert error codes.
Cypress.Commands.add('api', ({ method = 'GET', url, body, qs, auth = true }) => {
  return cy.request({
    method,
    url,
    body,
    qs,
    headers: auth ? { authorization: `Bearer ${Cypress.env('ACCESS_TOKEN')}` } : {},
    failOnStatusCode: false,
  })
})

// Users
Cypress.Commands.add('createUser', (user) => cy.api({ method: 'POST', url: '/users', body: user }))
Cypress.Commands.add('deleteUser', (userId) => cy.api({ method: 'DELETE', url: `/users/${userId}` }))

// Todos
Cypress.Commands.add('getTodos', (qs) => cy.api({ url: '/todos', qs }))
Cypress.Commands.add('getTodoById', (todoId) => cy.api({ url: `/todos/${todoId}` }))
Cypress.Commands.add('getUserTodos', (userId) => cy.api({ url: `/users/${userId}/todos` }))
Cypress.Commands.add('createTodo', (todo) => cy.api({ method: 'POST', url: '/todos', body: todo }))
Cypress.Commands.add('createTodoForUser', (userId, todo, { auth = true } = {}) =>
  cy.api({ method: 'POST', url: `/users/${userId}/todos`, body: todo, auth }))
Cypress.Commands.add('updateTodo', (todoId, todo, { auth = true } = {}) =>
  cy.api({ method: 'PUT', url: `/todos/${todoId}`, body: todo, auth }))
Cypress.Commands.add('deleteTodo', (todoId, { auth = true } = {}) =>
  cy.api({ method: 'DELETE', url: `/todos/${todoId}`, auth }))

// Test data: a fresh user, exposed as the aliases @userId
Cypress.Commands.add('setUpUser', () => {
  cy.createUser(newUser()).then(({ status, body }) => {
    expect(status, 'create user').to.eq(201)
    cy.wrap(body.id).as('userId')
  })
})

// Test data: a fresh user with one todo, exposed as @userId, @todoId and @todo
Cypress.Commands.add('setUpUserWithTodo', () => {
  const todo = newTodo()
  cy.setUpUser()
  cy.get('@userId').then((userId) => {
    cy.createTodoForUser(userId, todo).then(({ status, body }) => {
      expect(status, 'create todo').to.eq(201)
      cy.wrap(body.id).as('todoId')
      cy.wrap(todo).as('todo')
    })
  })
})

// Clean-up: deleting the user also removes its todos
Cypress.Commands.add('tearDownUser', () => {
  cy.get('@userId').then((userId) => {
    cy.deleteUser(userId).its('status').should('eq', 204)
  })
})
