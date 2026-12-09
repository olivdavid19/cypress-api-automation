describe('DELETE /todos/:id', () => {
  context('with an existing todo', () => {
    beforeEach(() => cy.setUpUserWithTodo())
    afterEach(() => cy.tearDownUser())

    it('deletes the todo', function () {
      cy.deleteTodo(this.todoId).its('status').should('eq', 204)
      cy.getTodoById(this.todoId).its('status').should('eq', 404)
    })

    // GoRest answers unauthenticated writes on existing todos with 404 instead of 401.
    // Either is acceptable; what matters is that the todo is still there.
    it('does not delete the todo without a token', function () {
      cy.deleteTodo(this.todoId, { auth: false }).its('status').should('be.oneOf', [401, 404])
      cy.getTodoById(this.todoId).its('status').should('eq', 200)
    })
  })

  it('returns 404 for an invalid todo id', () => {
    cy.deleteTodo('wrong').its('status').should('eq', 404)
  })
})
