import { faker } from '@faker-js/faker'

export const newUser = () => ({
  name: faker.person.fullName(),
  gender: faker.person.sex(),
  email: faker.internet.email({ provider: 'example.com' }),
  status: 'active',
})

// Date only (YYYY-MM-DD): GoRest returns due_on with its own time and timezone,
// so tests compare the date part.
export const newTodo = (overrides = {}) => ({
  status: 'pending',
  title: faker.lorem.sentence(3),
  due_on: faker.date.future().toISOString().slice(0, 10),
  ...overrides,
})
