<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Headless CMS Dashboard</h1>
        <p class="mt-2 text-gray-600">Manage your sites and content</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <UCard>
          <template #header>
            <h3 class="text-lg font-semibold">Total Sites</h3>
          </template>
          <p class="text-3xl font-bold text-primary">{{ sites.length }}</p>
        </UCard>

        <UCard>
          <template #header>
            <h3 class="text-lg font-semibold">Quick Actions</h3>
          </template>
          <UButton to="/sites" color="primary" block>Manage Sites</UButton>
        </UCard>

        <UCard>
          <template #header>
            <h3 class="text-lg font-semibold">API Status</h3>
          </template>
          <p class="text-green-600 font-semibold">✓ All systems operational</p>
        </UCard>
      </div>

      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">Recent Sites</h3>
        </template>
        <div v-if="sites.length === 0" class="text-center py-8 text-gray-500">
          No sites yet. <NuxtLink to="/sites" class="text-primary hover:underline">Create your first site</NuxtLink>
        </div>
        <div v-else class="space-y-4">
          <div v-for="site in sites.slice(0, 5)" :key="site.id" class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 class="font-semibold">{{ site.name }}</h4>
              <p class="text-sm text-gray-600">{{ site.slug }}</p>
            </div>
            <UButton :to="`/sites/${site.slug}`" size="sm">View</UButton>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data: sites } = await useFetch('/api/sites', { default: () => [] })
</script>
