<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Sites</h1>
          <p class="mt-2 text-gray-600">Manage all your sites</p>
        </div>
        <UButton @click="showCreateModal = true" color="primary">Create Site</UButton>
      </div>

      <div v-if="sites.length === 0" class="text-center py-16">
        <p class="text-gray-500 mb-4">No sites yet</p>
        <UButton @click="showCreateModal = true" color="primary">Create Your First Site</UButton>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard v-for="site in sites" :key="site.id">
          <template #header>
            <h3 class="text-lg font-semibold">{{ site.name }}</h3>
          </template>
          <p class="text-sm text-gray-600 mb-4">{{ site.description || 'No description' }}</p>
          <p class="text-xs text-gray-500 mb-4">Slug: {{ site.slug }}</p>
          <div class="flex gap-2">
            <UButton :to="`/sites/${site.slug}`" size="sm" block>Manage</UButton>
            <UButton @click="deleteSite(site.slug)" color="red" size="sm" variant="soft">Delete</UButton>
          </div>
        </UCard>
      </div>

      <UModal v-model="showCreateModal">
        <UCard>
          <template #header>
            <h3 class="text-lg font-semibold">Create New Site</h3>
          </template>
          <form @submit.prevent="createSite" class="space-y-4">
            <UFormGroup label="Name" required>
              <UInput v-model="newSite.name" placeholder="My Site" />
            </UFormGroup>
            <UFormGroup label="Slug" required>
              <UInput v-model="newSite.slug" placeholder="my-site" />
            </UFormGroup>
            <UFormGroup label="Description">
              <UTextarea v-model="newSite.description" placeholder="Site description" />
            </UFormGroup>
            <div class="flex gap-2">
              <UButton type="submit" color="primary" :loading="creating">Create</UButton>
              <UButton @click="showCreateModal = false" color="gray" variant="soft">Cancel</UButton>
            </div>
          </form>
        </UCard>
      </UModal>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data: sites, refresh } = await useFetch('/api/sites', { default: () => [] })

const showCreateModal = ref(false)
const creating = ref(false)
const newSite = ref({
  name: '',
  slug: '',
  description: ''
})

async function createSite() {
  creating.value = true
  try {
    await $fetch('/api/sites', {
      method: 'POST',
      body: newSite.value
    })
    showCreateModal.value = false
    newSite.value = { name: '', slug: '', description: '' }
    await refresh()
  } catch (error) {
    console.error('Failed to create site:', error)
  } finally {
    creating.value = false
  }
}

async function deleteSite(slug: string) {
  if (!confirm('Are you sure you want to delete this site?')) return
  
  try {
    await $fetch(`/api/sites/${slug}`, { method: 'DELETE' })
    await refresh()
  } catch (error) {
    console.error('Failed to delete site:', error)
  }
}
</script>
