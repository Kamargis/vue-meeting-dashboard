<template>
  <v-card class="mb-4">
    <v-card-title>Filter Meetings</v-card-title>
    <v-card-text>
      <v-row>
        <!-- Search input -->
        <v-col cols="12" md="6">
          <v-text-field
            v-model="localFilters.search"
            label="Search"
            placeholder="Search title, description, location..."
            prepend-inner-icon="mdi-magnify"
            clearable
            density="compact"
            @update:model-value="emitFilters"
          />
        </v-col>

        <!-- Status filter -->
        <v-col cols="12" md="6">
          <v-select
            v-model="localFilters.statuses"
            :items="statusOptions"
            label="Status"
            multiple
            chips
            closable-chips
            density="compact"
            @update:model-value="emitFilters"
          />
        </v-col>

        <!-- Committee filter -->
        <v-col cols="12" md="6">
          <v-select
            v-model="localFilters.committees"
            :items="committeeOptions"
            label="Committee"
            multiple
            chips
            closable-chips
            density="compact"
            @update:model-value="emitFilters"
          />
        </v-col>

        <!-- Date range -->
        <v-col cols="6" md="3">
          <v-text-field
            v-model="localFilters.dateRange.start"
            label="Start Date"
            type="date"
            density="compact"
            @update:model-value="emitFilters"
          />
        </v-col>
        <v-col cols="6" md="3">
          <v-text-field
            v-model="localFilters.dateRange.end"
            label="End Date"
            type="date"
            density="compact"
            @update:model-value="emitFilters"
          />
        </v-col>
      </v-row>

      <!-- Reset button -->
      <v-row>
        <v-col cols="12">
          <v-btn
            color="secondary"
            variant="outlined"
            size="small"
            @click="resetFilters"
          >
            <v-icon start>mdi-refresh</v-icon>
            Reset Filters
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { MeetingFilters, MeetingStatus, CommitteeType } from '@/types/meeting'

interface Props {
  modelValue: MeetingFilters
  availableCommittees: CommitteeType[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [filters: MeetingFilters]
  reset: []
}>()

const localFilters = ref<MeetingFilters>({ ...props.modelValue })
const statusOptions: MeetingStatus[] = ['upcoming', 'live', 'historical']
const committeeOptions = ref(props.availableCommittees)

watch(
  () => props.modelValue,
  (newFilters) => {
    localFilters.value = { ...newFilters }
  }
)

watch(
  () => props.availableCommittees,
  (newCommittees) => {
    committeeOptions.value = newCommittees
  }
)

function emitFilters() {
  emit('update:modelValue', { ...localFilters.value })
}

function resetFilters() {
  localFilters.value = {
    search: '',
    statuses: [],
    committees: [],
    dateRange: {
      start: null,
      end: null,
    },
  }
  emit('reset')
  emitFilters()
}
</script>

<style scoped>
</style>
