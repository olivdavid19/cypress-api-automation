const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://gorest.co.in/public/v2/',
    video: false,
    setupNodeEvents(on, config) {
      if (!config.env.ACCESS_TOKEN) {
        throw new Error(
          'Missing ACCESS_TOKEN. Copy cypress.example.env.json to cypress.env.json and add your GoRest token, ' +
          'or set the CYPRESS_ACCESS_TOKEN environment variable.'
        )
      }
      return config
    },
  },
})
