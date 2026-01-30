<template>
  <v-card>
    <v-card-title>
      <v-row align="center">
        <v-col>
          Meetings
          <v-chip class="ml-2" size="small">
            {{ meetings.length }} results
          </v-chip>
        </v-col>
      </v-row>
    </v-card-title>

    <v-data-table
      :headers="headers"
      :items="meetings"
      :loading="loading"
      :items-per-page="10"
      :items-per-page-options="[5, 10, 25, 50]"
      class="elevation-1"
      @click:row="handleRowClick"
    >
      <!-- Custom status column with color chips -->
      <template #item.status="{ item }">
        <v-chip
          :color="getStatusColor(item.status)"
          size="small"
          variant="flat"
        >
          {{ item.status }}
        </v-chip>
      </template>

      <!-- Format date display -->
      <template #item.eventDateStart="{ item }">
        {{ formatDate(item.eventDateStart) }}
      </template>

      <!-- Committee with icon -->
      <template #item.committee="{ item }">
        <v-chip size="small" variant="outlined">
          <v-icon start>{{ getCommitteeIcon(item.committee) }}</v-icon>
          {{ item.committee }}
        </v-chip>
      </template>

      <!-- Attendees with icon -->
      <template #item.attendees="{ item }">
        <v-chip size="small" variant="text">
          <v-icon start size="small">mdi-account-group</v-icon>
          {{ item.attendees }}
        </v-chip>
      </template>

      <!-- Loading state -->
      <template #loading>
        <v-skeleton-loader type="table-row@10" />
      </template>

      <!-- No data state -->
      <template #no-data>
        <v-empty-state
          headline="No meetings found"
          title="Try adjusting your filters"
          icon="mdi-calendar-blank"
        />
      </template>
    </v-data-table>
  </v-card>
</template>

<script setup lang="ts">
import type { Meeting } from '@/types/meeting'

interface Props {
  meetings: Meeting[]
  loading?: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  'meeting-selected': [meeting: Meeting]
}>()

const headers = [
  { title: 'Title', key: 'title', sortable: true },
  { title: 'Committee', key: 'committee', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Date', key: 'eventDateStart', sortable: true },
  { title: 'Attendees', key: 'attendees', sortable: true, align: 'center' as const },
  { title: 'Location', key: 'location', sortable: true },
]

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    upcoming: 'info',
    live: 'success',
    historical: 'grey',
  }
  return colors[status] || 'grey'
}

function getCommitteeIcon(committee: string): string {
  const icons: Record<string, string> = {
    Environment: 'mdi-leaf',
    Finance: 'mdi-currency-usd',
    Health: 'mdi-hospital-box',
    Education: 'mdi-school',
    Technology: 'mdi-laptop',
  }
  return icons[committee] || 'mdi-folder'
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function handleRowClick(_event: Event, { item }: { item: Meeting }) {
  emit('meeting-selected', item)
}
</script>

<style scoped>
:deep(.v-data-table__tr) {
  cursor: pointer;
}

:deep(.v-data-table__tr:hover) {
  background-color: rgba(0, 0, 0, 0.04);
}
</style>
