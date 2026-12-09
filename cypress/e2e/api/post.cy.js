import { newTodo } from '../../support/factories'

describe('POST /users/:id/todos', () => {
  beforeEach(() => cy.setUpUser())
  afterEach(() => cy.tearDownUser())

  it('creates a todo for the user', function () {
    const todo = newTodo()

    cy.createTodoForUser(this.userId, todo).then(({ status, body }) => {
      expect(status).to.eq(201)
      expect(body).to.include({ user_id: this.userId, title: todo.title, status: todo.status })
      expect(body.due_on.startsWith(todo.due_on), `due_on ${body.due_on} starts with ${todo.due_on}`).to.be.true
    })
  })

  it('rejects a todo without a token', function () {
    cy.createTodoForUser(this.userId, newTodo(), { auth: false }).its('status').should('eq', 401)
    cy.getUserTodos(this.userId).its('body').should('be.empty')
  })
})

describe('POST /todos', () => {
  it('rejects an empty body and names every missing field', () => {
    cy.createTodo({}).then(({ status, body }) => {
      expect(status).to.eq(422)
      expect(body.map((error) => error.field)).to.include.members(['user', 'user_id', 'title', 'status'])
    })
  })
})
