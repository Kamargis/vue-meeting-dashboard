import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Meeting,
  MeetingFilters,
  CommitteeType,
  AsyncState,
} from '@/types/meeting'
import meetingsData from '@/data/meetings.json'

export const useMeetingsStore = defineStore('meetings', () => {
  const asyncState = ref<AsyncState<Meeting[]>>({ status: 'idle' })
  const selectedMeeting = ref<Meeting | null>(null)

  const filters = ref<MeetingFilters>({
    search: '',
    statuses: [],
    committees: [],
    dateRange: {
      start: null,
      end: null,
    },
  })

  const meetings = computed<Meeting[]>(() => {
    if (asyncState.value.status === 'success') {
      return asyncState.value.data
    }
    return []
  })

  const filteredMeetings = computed<Meeting[]>(() => {
    let result = meetings.value

    if (filters.value.search) {
      const searchLower = filters.value.search.toLowerCase()
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(searchLower) ||
          m.description.toLowerCase().includes(searchLower) ||
          m.location.toLowerCase().includes(searchLower)
      )
    }

    // Use Set for O(1) lookup performance
    if (filters.value.statuses.length > 0) {
      const statusSet = new Set(filters.value.statuses)
      result = result.filter((m) => statusSet.has(m.status))
    }

    if (filters.value.committees.length > 0) {
      const committeeSet = new Set(filters.value.committees)
      result = result.filter((m) => committeeSet.has(m.committee))
    }

    if (filters.value.dateRange.start) {
      const startDate = new Date(filters.value.dateRange.start)
      result = result.filter((m) => new Date(m.eventDateStart) >= startDate)
    }
    if (filters.value.dateRange.end) {
      const endDate = new Date(filters.value.dateRange.end)
      result = result.filter((m) => new Date(m.eventDateEnd) <= endDate)
    }

    return result
  })

  const availableCommittees = computed<CommitteeType[]>(() => {
    const committees = new Set<CommitteeType>()
    meetings.value.forEach((m) => committees.add(m.committee))
    return Array.from(committees).sort()
  })

  const stats = computed(() => ({
    total: meetings.value.length,
    filtered: filteredMeetings.value.length,
    upcoming: meetings.value.filter((m) => m.status === 'upcoming').length,
    live: meetings.value.filter((m) => m.status === 'live').length,
    historical: meetings.value.filter((m) => m.status === 'historical').length,
  }))

  async function fetchMeetings() {
    asyncState.value = { status: 'loading' }

    try {
      await new Promise((resolve) => setTimeout(resolve, 500))
      const data = meetingsData as Meeting[]
      asyncState.value = { status: 'success', data }
    } catch (error) {
      asyncState.value = {
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to fetch meetings',
      }
    }
  }

  function setFilters(newFilters: Partial<MeetingFilters>) {
    filters.value = { ...filters.value, ...newFilters }
  }

  function resetFilters() {
    filters.value = {
      search: '',
      statuses: [],
      committees: [],
      dateRange: {
        start: null,
        end: null,
      },
    }
  }

  function selectMeeting(meeting: Meeting | null) {
    selectedMeeting.value = meeting
  }

  return {
    asyncState,
    filters,
    selectedMeeting,
    meetings,
    filteredMeetings,
    availableCommittees,
    stats,
    fetchMeetings,
    setFilters,
    resetFilters,
    selectMeeting,
  }
})
