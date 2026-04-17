<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <UButton :to="`/sites/${siteSlug}/${contentTypeSlug}`" variant="soft" size="sm" class="mb-4">← Back to Contents</UButton>
        <h1 class="text-3xl font-bold text-gray-900">Create New Content</h1>
      </div>

      <UCard>
        <form @submit.prevent="createContent" class="space-y-6">
          <UFormGroup label="Title" required>
            <UInput v-model="newContent.title" placeholder="Content title" />
          </UFormGroup>

          <UFormGroup label="Slug" required>
            <UInput v-model="newContent.slug" placeholder="content-slug" />
          </UFormGroup>

          <UFormGroup label="Status">
            <USelect v-model="newContent.status" :options="statusOptions" />
          </UFormGroup>

          <UFormGroup label="Body (JSON)">
            <UTextarea v-model="bodyJson" placeholder='{"content": "Your content here"}' rows="10" />
          </UFormGroup>

          <div class="flex gap-2">
            <UButton type="submit" color="primary" :loading="creating">Create</UButton>
            <UButton :to="`/sites/${siteSlug}/${contentTypeSlug}`" color="gray" variant="soft">Cancel</UButton>
          </div>
        </form>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const siteSlug = route.params.slug as string
const contentTypeSlug = route.params.contentType as string

const creating = ref(false)
const bodyJson = ref('{}')
const newContent = ref({
  title: '',
  slug: '',
  status: 'draft',
  body: {}
})

const statusOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
  { label: 'Archived', value: 'archived' }
]

async function createContent() {
  creating.value = true
  try {
    const body = JSON.parse(bodyJson.value)
    await $fetch(`/api/contents/${siteSlug}/${contentTypeSlug}`, {
      method: 'POST',
      body: {
        ...newContent.value,
        body
      }
    })
    router.push(`/sites/${siteSlug}/${contentTypeSlug}`)
  } catch (error) {
    console.error('Failed to create content:', error)
  } finally {
    creating.value = false
  }
}
</script>
