export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    const url = event.node.req.url || ''
    if (url.startsWith('/api/')) {
      // Mark this as an API request to skip SSR
      event.context.isApi = true
      // Set response type to JSON
      event.node.res.setHeader('Content-Type', 'application/json')
    }
  })
})
