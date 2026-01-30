<template>
  <v-container fluid>
    <!-- Header with stats -->
    <v-row class="mb-4">
      <v-col cols="12">
        <h1 class="text-h3 mb-2">Meeting Dashboard</h1>
        <p class="text-subtitle-1 text-medium-emphasis">
          Track and analyze legislative meetings
        </p>
      </v-col>
    </v-row>

    <!-- Stats Cards -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="3">
        <v-card color="primary" variant="tonal">
          <v-card-text>
            <div class="text-overline mb-1">Total Meetings</div>
            <div class="text-h4">{{ meetingsStore.stats.total }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card color="info" variant="tonal">
          <v-card-text>
            <div class="text-overline mb-1">Upcoming</div>
            <div class="text-h4">{{ meetingsStore.stats.upcoming }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card color="success" variant="tonal">
          <v-card-text>
            <div class="text-overline mb-1">Live</div>
            <div class="text-h4">{{ meetingsStore.stats.live }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card color="grey" variant="tonal">
          <v-card-text>
            <div class="text-overline mb-1">Historical</div>
            <div class="text-h4">{{ meetingsStore.stats.historical }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Chart -->
    <v-row class="mb-4">
      <v-col cols="12">
        <MeetingChart :meetings="meetingsStore.filteredMeetings" />
      </v-col>
    </v-row>

    <!-- Filters -->
    <v-row class="mb-4">
      <v-col cols="12">
        <MeetingFilters
          v-model="meetingsStore.filters"
          :available-committees="meetingsStore.availableCommittees"
          @reset="meetingsStore.resetFilters"
        />
      </v-col>
    </v-row>

    <!-- Loading state -->
    <v-row v-if="meetingsStore.asyncState.status === 'loading'">
      <v-col cols="12">
        <v-card>
          <v-card-text class="text-center py-12">
            <v-progress-circular
              indeterminate
              color="primary"
              size="64"
            />
            <p class="mt-4 text-h6">Loading meetings...</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Error state -->
    <v-row v-else-if="meetingsStore.asyncState.status === 'error'">
      <v-col cols="12">
        <v-alert
          type="error"
          variant="tonal"
          prominent
        >
          <v-alert-title>Error Loading Meetings</v-alert-title>
          {{ meetingsStore.asyncState.error }}
        </v-alert>
      </v-col>
    </v-row>

    <!-- Meeting List -->
    <v-row v-else-if="meetingsStore.asyncState.status === 'success'">
      <v-col cols="12">
        <MeetingList
          :meetings="meetingsStore.filteredMeetings"
          @meeting-selected="handleMeetingSelected"
        />
      </v-col>
    </v-row>

    <!-- Detail Modal -->
    <MeetingDetailModal
      v-model="isModalOpen"
      :meeting="meetingsStore.selectedMeeting"
    />
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useMeetingsStore } from '@/stores/meetings'
import MeetingFilters from '@/components/MeetingFilters.vue'
import MeetingList from '@/components/MeetingList.vue'
import MeetingChart from '@/components/MeetingChart.vue'
import MeetingDetailModal from '@/components/MeetingDetailModal.vue'
import type { Meeting } from '@/types/meeting'

const meetingsStore = useMeetingsStore()
const isModalOpen = ref(false)

onMounted(async () => {
  await meetingsStore.fetchMeetings()
})

function handleMeetingSelected(meeting: Meeting) {
  meetingsStore.selectMeeting(meeting)
  isModalOpen.value = true
}
</script>

<style scoped>
.v-container {
  max-width: 1400px;
}
</style>
