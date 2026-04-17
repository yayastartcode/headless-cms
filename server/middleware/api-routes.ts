export default defineEventHandler((event) => {
  // Skip API routes from SSR rendering
  const url = event.node.req.url || ''
  if (url.startsWith('/api/')) {
    // Mark as handled by API, not pages
    event.context.isApi = true
  }
})
