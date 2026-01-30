<template>
  <v-dialog
    :model-value="modelValue"
    max-width="800"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card v-if="meeting">
      <v-card-title class="d-flex justify-space-between align-center">
        <span>{{ meeting.title }}</span>
        <v-btn
          icon="mdi-close"
          variant="text"
          @click="emit('update:modelValue', false)"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <v-row>
          <!-- Status Badge -->
          <v-col cols="12">
            <v-chip
              :color="getStatusColor(meeting.status)"
              size="large"
              class="mb-4"
            >
              <v-icon start>{{ getStatusIcon(meeting.status) }}</v-icon>
              {{ meeting.status.toUpperCase() }}
            </v-chip>
          </v-col>

          <!-- Meeting Details Grid -->
          <v-col cols="12" md="6">
            <div class="detail-item">
              <v-icon class="mr-2">mdi-folder</v-icon>
              <strong>Committee:</strong>
              <span class="ml-2">{{ meeting.committee }}</span>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="detail-item">
              <v-icon class="mr-2">mdi-account-group</v-icon>
              <strong>Attendees:</strong>
              <span class="ml-2">{{ meeting.attendees }}</span>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="detail-item">
              <v-icon class="mr-2">mdi-calendar-start</v-icon>
              <strong>Start:</strong>
              <span class="ml-2">{{ formatDateTime(meeting.eventDateStart) }}</span>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="detail-item">
              <v-icon class="mr-2">mdi-calendar-end</v-icon>
              <strong>End:</strong>
              <span class="ml-2">{{ formatDateTime(meeting.eventDateEnd) }}</span>
            </div>
          </v-col>

          <v-col cols="12">
            <div class="detail-item">
              <v-icon class="mr-2">mdi-map-marker</v-icon>
              <strong>Location:</strong>
              <span class="ml-2">{{ meeting.location }}</span>
            </div>
          </v-col>

          <!-- Description -->
          <v-col cols="12">
            <v-divider class="my-4" />
            <h3 class="text-h6 mb-2">Description</h3>
            <p class="text-body-1">{{ meeting.description }}</p>
          </v-col>

          <!-- Agenda Items -->
          <v-col cols="12">
            <v-divider class="my-4" />
            <h3 class="text-h6 mb-2">Agenda Items</h3>
            <v-list density="compact">
              <v-list-item
                v-for="(item, index) in meeting.agendaItems"
                :key="index"
                :prepend-icon="`mdi-numeric-${index + 1}-circle`"
              >
                {{ item }}
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider />

      <v-card-actions>
        <v-spacer />
        <v-btn
          color="primary"
          variant="text"
          @click="emit('update:modelValue', false)"
        >
          Close
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import type { Meeting } from '@/types/meeting'

interface Props {
  modelValue: boolean
  meeting: Meeting | null
}

defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    upcoming: 'info',
    live: 'success',
    historical: 'grey',
  }
  return colors[status] || 'grey'
}

function getStatusIcon(status: string): string {
  const icons: Record<string, string> = {
    upcoming: 'mdi-calendar-clock',
    live: 'mdi-broadcast',
    historical: 'mdi-archive',
  }
  return icons[status] || 'mdi-calendar'
}

function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.detail-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

:deep(.v-dialog) {
  overflow-y: auto;
}
</style>
