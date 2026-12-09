const todoSchema = {
  type: 'object',
  required: ['id', 'user_id', 'title', 'due_on', 'status'],
  properties: {
    id: { type: 'number' },
    user_id: { type: 'number' },
    title: { type: 'string' },
    due_on: { type: ['string', 'null'] },
    status: { type: 'string', enum: ['pending', 'completed'] },
  },
}

describe('GET /todos', () => {
  it('returns a page of at most 10 todos by default', () => {
    cy.getTodos().then(({ status, body }) => {
      expect(status).to.eq(200)
      expect(body).to.be.an('array').that.is.not.empty
      expect(body.length).to.be.at.most(10)
    })
  })

  ;[1, 100].forEach((perPage) => {
    it(`returns exactly ${perPage} todos when per_page=${perPage}`, () => {
      cy.getTodos({ per_page: perPage }).then(({ status, body }) => {
        expect(status).to.eq(200)
        expect(body).to.have.length(perPage)
      })
    })
  })

  // Assumption: 100 is the maximum page size, so a larger value falls back to the default (10).
  it('falls back to 10 todos when per_page is above the maximum', () => {
    cy.getTodos({ per_page: 101 }).then(({ status, body }) => {
      expect(status).to.eq(200)
      expect(body).to.have.length(10)
    })
  })

  it('returns todos that match the schema', () => {
    cy.getTodos().then(({ status, body }) => {
      expect(status).to.eq(200)
      body.forEach((todo) => expect(todo).to.be.jsonSchema(todoSchema))
    })
  })

  it('filters todos by status', () => {
    cy.getTodos({ status: 'completed' }).then(({ status, body }) => {
      expect(status).to.eq(200)
      expect(body).to.be.an('array').that.is.not.empty
      body.forEach((todo) => expect(todo.status).to.eq('completed'))
    })
  })

  it('returns an empty list for an unknown status', () => {
    cy.getTodos({ status: 'wrong' }).then(({ status, body }) => {
      expect(status).to.eq(200)
      expect(body).to.be.an('array').that.is.empty
    })
  })

  context('todos of a specific user', () => {
    beforeEach(() => cy.setUpUserWithTodo())
    afterEach(() => cy.tearDownUser())

    const expectOnlyTheUserTodo = (body, todo) => {
      expect(body).to.have.length(1)
      expect(body[0]).to.include({ title: todo.title, status: todo.status })
      expect(body[0].due_on.startsWith(todo.due_on), `due_on ${body[0].due_on} starts with ${todo.due_on}`).to.be.true
    }

    it('via the user_id query parameter', function () {
      cy.getTodos({ user_id: this.userId }).then(({ status, body }) => {
        expect(status).to.eq(200)
        expectOnlyTheUserTodo(body, this.todo)
      })
    })

    it('via /users/:id/todos', function () {
      cy.getUserTodos(this.userId).then(({ status, body }) => {
        expect(status).to.eq(200)
        expectOnlyTheUserTodo(body, this.todo)
      })
    })
  })

  it('returns 404 for an unknown endpoint', () => {
    cy.api({ url: '/todoss' }).its('status').should('eq', 404)
  })

  it('returns 404 for an invalid todo id', () => {
    cy.getTodoById('wrong').its('status').should('eq', 404)
  })
})
