export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  devtools: { enabled: true },
  ssr: true,
  
  modules: ['@nuxt/ui'],
  
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || 'postgresql://cms:cms@localhost:5432/cms',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    public: {
      apiBase: process.env.API_BASE || '/api'
    }
  },
  
  routeRules: {
    '/api/**': { ssr: false }
  },
  
  nitro: {
    experimental: {
      database: true
    }
  },
  
  typescript: {
    strict: true,
    typeCheck: false
  }
})
