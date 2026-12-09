import { newTodo } from '../../support/factories'

describe('PUT /todos/:id', () => {
  beforeEach(() => cy.setUpUserWithTodo())
  afterEach(() => cy.tearDownUser())

  it('updates the todo', function () {
    const changes = newTodo({ status: 'completed' })

    cy.updateTodo(this.todoId, changes).then(({ status, body }) => {
      expect(status).to.eq(200)
      expect(body).to.include({ title: changes.title, status: changes.status })
      expect(body.due_on.startsWith(changes.due_on), `due_on ${body.due_on} starts with ${changes.due_on}`).to.be.true
    })
  })

  // GoRest answers unauthenticated writes on existing todos with 404 instead of 401.
  // Either is acceptable; what matters is that the todo did not change.
  it('does not update the todo without a token', function () {
    cy.updateTodo(this.todoId, newTodo({ status: 'completed' }), { auth: false })
      .its('status')
      .should('be.oneOf', [401, 404])

    cy.getTodoById(this.todoId).then(({ status, body }) => {
      expect(status).to.eq(200)
      expect(body).to.include({ title: this.todo.title, status: this.todo.status })
    })
  })
})
