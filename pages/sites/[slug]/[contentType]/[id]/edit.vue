<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <UButton :to="`/sites/${siteSlug}/${contentTypeSlug}`" variant="soft" size="sm" class="mb-4">← Back to Contents</UButton>
        <h1 class="text-3xl font-bold text-gray-900">Edit Content</h1>
      </div>

      <UCard v-if="content">
        <form @submit.prevent="updateContent" class="space-y-6">
          <UFormGroup label="Title" required>
            <UInput v-model="editContent.title" placeholder="Content title" />
          </UFormGroup>

          <UFormGroup label="Slug (read-only)">
            <UInput :model-value="content.slug" disabled />
          </UFormGroup>

          <UFormGroup label="Status">
            <USelect v-model="editContent.status" :options="statusOptions" />
          </UFormGroup>

          <UFormGroup label="Body (JSON)">
            <UTextarea v-model="bodyJson" placeholder='{"content": "Your content here"}' rows="10" />
          </UFormGroup>

          <div class="flex gap-2">
            <UButton type="submit" color="primary" :loading="updating">Update</UButton>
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
const contentId = route.params.id as string

const { data: allContents } = await useFetch(`/api/contents/${siteSlug}/${contentTypeSlug}`)
const content = computed(() => (allContents.value as any[])?.find((c: any) => c.id === contentId))

const updating = ref(false)
const bodyJson = ref(JSON.stringify(content.value?.body || {}, null, 2))
const editContent = ref({
  title: content.value?.title || '',
  status: content.value?.status || 'draft',
  body: {}
})

watch(content, (newContent) => {
  if (newContent) {
    editContent.value.title = newContent.title
    editContent.value.status = newContent.status
    bodyJson.value = JSON.stringify(newContent.body, null, 2)
  }
}, { immediate: true })

const statusOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
  { label: 'Archived', value: 'archived' }
]

async function updateContent() {
  if (!content.value) return
  
  updating.value = true
  try {
    const body = JSON.parse(bodyJson.value)
    await $fetch(`/api/contents/${siteSlug}/${contentTypeSlug}/${content.value.slug}`, {
      method: 'PUT',
      body: {
        ...editContent.value,
        body
      }
    })
    router.push(`/sites/${siteSlug}/${contentTypeSlug}`)
  } catch (error) {
    console.error('Failed to update content:', error)
  } finally {
    updating.value = false
  }
}
</script>
