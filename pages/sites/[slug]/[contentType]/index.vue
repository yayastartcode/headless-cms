<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <UButton :to="`/sites/${siteSlug}`" variant="soft" size="sm" class="mb-4">← Back to Site</UButton>
        <h1 class="text-3xl font-bold text-gray-900">{{ contentType?.name || contentTypeSlug }} Contents</h1>
      </div>

      <div class="mb-8 flex items-center justify-between">
        <h2 class="text-xl font-semibold">All Contents</h2>
        <UButton :to="`/sites/${siteSlug}/${contentTypeSlug}/new`" color="primary">Create Content</UButton>
      </div>

      <div v-if="contents.length === 0" class="text-center py-16">
        <p class="text-gray-500 mb-4">No contents yet</p>
        <UButton :to="`/sites/${siteSlug}/${contentTypeSlug}/new`" color="primary">Create Your First Content</UButton>
      </div>

      <div v-else class="space-y-4">
        <UCard v-for="content in contents" :key="content.id">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-semibold">{{ content.title }}</h3>
              <p class="text-sm text-gray-600">{{ content.slug }}</p>
              <p class="text-xs text-gray-500 mt-1">
                Status: <span :class="statusColor(content.status)">{{ content.status }}</span>
              </p>
            </div>
            <div class="flex gap-2">
              <UButton :to="`/sites/${siteSlug}/${contentTypeSlug}/${content.id}/edit`" size="sm">Edit</UButton>
              <UButton @click="deleteContent(content.slug)" color="red" size="sm" variant="soft">Delete</UButton>
            </div>
          </div>
        </UCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const siteSlug = route.params.slug as string
const contentTypeSlug = route.params.contentType as string

const { data: allContentTypes } = await useFetch(`/api/content-types/${siteSlug}`, { default: () => [] })
const contentType = computed(() => (allContentTypes.value as any[])?.find((ct: any) => ct.slug === contentTypeSlug))

const { data: contents, refresh } = await useFetch(`/api/contents/${siteSlug}/${contentTypeSlug}`, { default: () => [] })

function statusColor(status: string) {
  const colors: Record<string, string> = {
    draft: 'text-yellow-600',
    published: 'text-green-600',
    archived: 'text-gray-600'
  }
  return colors[status] || 'text-gray-600'
}

async function deleteContent(slug: string) {
  if (!confirm('Are you sure you want to delete this content?')) return
  
  try {
    await $fetch(`/api/contents/${siteSlug}/${contentTypeSlug}/${slug}`, { method: 'DELETE' })
    await refresh()
  } catch (error) {
    console.error('Failed to delete content:', error)
  }
}
</script>
