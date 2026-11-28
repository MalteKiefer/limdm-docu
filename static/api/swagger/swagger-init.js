// Starts Swagger UI for the bundled openapi.json. Read only: there is no server
// behind the documentation site, so "Try it out" is switched off.
;(function () {
  'use strict'
  var dark = window.matchMedia('(prefers-color-scheme: dark)')
  function theme() {
    document.documentElement.classList.toggle('dark-mode', dark.matches)
  }
  theme()
  dark.addEventListener('change', theme)

  window.SwaggerUIBundle({
    url: '../openapi.json',
    dom_id: '#swagger-ui',
    deepLinking: true,
    validatorUrl: null, // the default asks validator.swagger.io
    supportedSubmitMethods: [],
  })
})()
