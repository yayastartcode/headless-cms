<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <UButton to="/sites" variant="soft" size="sm" class="mb-4">← Back to Sites</UButton>
        <h1 class="text-3xl font-bold text-gray-900">{{ site?.name }}</h1>
        <p class="mt-2 text-gray-600">{{ site?.description || 'No description' }}</p>
      </div>

      <div class="mb-8 flex items-center justify-between">
        <h2 class="text-xl font-semibold">Content Types</h2>
        <UButton @click="showCreateModal = true" color="primary">Create Content Type</UButton>
      </div>

      <div v-if="contentTypes.length === 0" class="text-center py-16">
        <p class="text-gray-500 mb-4">No content types yet</p>
        <UButton @click="showCreateModal = true" color="primary">Create Your First Content Type</UButton>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard v-for="ct in contentTypes" :key="ct.id">
          <template #header>
            <h3 class="text-lg font-semibold">{{ ct.name }}</h3>
          </template>
          <p class="text-xs text-gray-500 mb-4">Slug: {{ ct.slug }}</p>
          <div class="flex gap-2">
            <UButton :to="`/sites/${slug}/${ct.slug}`" size="sm" block>View Contents</UButton>
            <UButton @click="deleteContentType(ct.slug)" color="red" size="sm" variant="soft">Delete</UButton>
          </div>
        </UCard>
      </div>

      <UModal v-model="showCreateModal">
        <UCard>
          <template #header>
            <h3 class="text-lg font-semibold">Create Content Type</h3>
          </template>
          <form @submit.prevent="createContentType" class="space-y-4">
            <UFormGroup label="Name" required>
              <UInput v-model="newContentType.name" placeholder="Blog" />
            </UFormGroup>
            <UFormGroup label="Slug" required>
              <UInput v-model="newContentType.slug" placeholder="blog" />
            </UFormGroup>
            <UFormGroup label="Schema (JSON)">
              <UTextarea v-model="schemaJson" placeholder='{"title": "string", "content": "text"}' rows="5" />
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
const route = useRoute()
const slug = route.params.slug as string

const { data: site } = await useFetch(`/api/sites/${slug}`)
const { data: contentTypes, refresh } = await useFetch(`/api/sites/${slug}/content-types`, { default: () => [] })

const showCreateModal = ref(false)
const creating = ref(false)
const schemaJson = ref('{}')
const newContentType = ref({
  name: '',
  slug: '',
  schema: {}
})

async function createContentType() {
  creating.value = true
  try {
    const schema = JSON.parse(schemaJson.value)
    await $fetch(`/api/sites/${slug}/content-types`, {
      method: 'POST',
      body: {
        ...newContentType.value,
        schema
      }
    })
    showCreateModal.value = false
    newContentType.value = { name: '', slug: '', schema: {} }
    schemaJson.value = '{}'
    await refresh()
  } catch (error) {
    console.error('Failed to create content type:', error)
  } finally {
    creating.value = false
  }
}

async function deleteContentType(ctSlug: string) {
  if (!confirm('Are you sure you want to delete this content type?')) return
  
  try {
    await $fetch(`/api/sites/${slug}/content-types/${ctSlug}`, { method: 'DELETE' })
    await refresh()
  } catch (error) {
    console.error('Failed to delete content type:', error)
  }
}
</script>
