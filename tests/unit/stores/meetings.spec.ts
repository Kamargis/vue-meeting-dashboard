/**
 * Unit tests for Pinia meetings store
 *
 * REACT COMPARISON:
 * - Vitest ≈ Jest (same API, faster execution)
 * - setActivePinia ≈ Redux store setup in tests
 * - Testing store directly ≈ testing Redux actions/selectors
 *
 * KEY DIFFERENCES:
 * - No mock store needed, test real Pinia store
 * - Direct access to state/getters (no useSelector mocking)
 * - Actions are async functions, test like normal async code
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useMeetingsStore } from '@/stores/meetings'
import type { MeetingFilters } from '@/types/meeting'

describe('useMeetingsStore', () => {
  beforeEach(() => {
    // Create fresh Pinia instance for each test (isolation)
    // REACT: Similar to creating new Redux store per test
    setActivePinia(createPinia())
  })

  describe('initial state', () => {
    it('should have idle async state', () => {
      const store = useMeetingsStore()
      expect(store.asyncState.status).toBe('idle')
    })

    it('should have empty filters', () => {
      const store = useMeetingsStore()
      expect(store.filters.search).toBe('')
      expect(store.filters.statuses).toEqual([])
      expect(store.filters.committees).toEqual([])
    })

    it('should have no selected meeting', () => {
      const store = useMeetingsStore()
      expect(store.selectedMeeting).toBeNull()
    })
  })

  describe('fetchMeetings action', () => {
    it('should load meetings successfully', async () => {
      const store = useMeetingsStore()

      // Start with idle
      expect(store.asyncState.status).toBe('idle')

      // Trigger fetch
      const promise = store.fetchMeetings()

      // Should be loading (async state pattern)
      expect(store.asyncState.status).toBe('loading')

      // Wait for completion
      await promise

      // Should be success with data
      expect(store.asyncState.status).toBe('success')
      if (store.asyncState.status === 'success') {
        expect(store.asyncState.data).toBeInstanceOf(Array)
        expect(store.asyncState.data.length).toBeGreaterThan(0)
      }
    })

    it('should populate meetings getter after fetch', async () => {
      const store = useMeetingsStore()

      expect(store.meetings).toEqual([])

      await store.fetchMeetings()

      expect(store.meetings.length).toBeGreaterThan(0)
      expect(store.meetings[0]).toHaveProperty('id')
      expect(store.meetings[0]).toHaveProperty('title')
      expect(store.meetings[0]).toHaveProperty('committee')
    })
  })

  describe('filtering', () => {
    beforeEach(async () => {
      const store = useMeetingsStore()
      await store.fetchMeetings()
    })

    it('should filter by search string', () => {
      const store = useMeetingsStore()
      const totalMeetings = store.meetings.length

      store.setFilters({ search: 'Climate' })

      expect(store.filteredMeetings.length).toBeLessThan(totalMeetings)
      expect(store.filteredMeetings.length).toBeGreaterThan(0)
      expect(
        store.filteredMeetings.every(
          (m) =>
            m.title.toLowerCase().includes('climate') ||
            m.description.toLowerCase().includes('climate') ||
            m.location.toLowerCase().includes('climate')
        )
      ).toBe(true)
    })

    it('should filter by status', () => {
      const store = useMeetingsStore()

      store.setFilters({ statuses: ['upcoming'] })

      expect(store.filteredMeetings.every((m) => m.status === 'upcoming')).toBe(true)
      expect(store.filteredMeetings.length).toBeGreaterThan(0)
    })

    it('should filter by committee', () => {
      const store = useMeetingsStore()

      store.setFilters({ committees: ['Environment'] })

      expect(
        store.filteredMeetings.every((m) => m.committee === 'Environment')
      ).toBe(true)
      expect(store.filteredMeetings.length).toBeGreaterThan(0)
    })

    it('should combine multiple filters', () => {
      const store = useMeetingsStore()

      store.setFilters({
        statuses: ['historical'],
        committees: ['Finance'],
      })

      expect(
        store.filteredMeetings.every(
          (m) => m.status === 'historical' && m.committee === 'Finance'
        )
      ).toBe(true)
    })

    it('should reset filters', () => {
      const store = useMeetingsStore()
      const totalMeetings = store.meetings.length

      // Apply filters
      store.setFilters({ search: 'test', statuses: ['upcoming'] })
      expect(store.filteredMeetings.length).toBeLessThan(totalMeetings)

      // Reset
      store.resetFilters()

      expect(store.filters.search).toBe('')
      expect(store.filters.statuses).toEqual([])
      expect(store.filteredMeetings.length).toBe(totalMeetings)
    })
  })

  describe('stats getter', () => {
    beforeEach(async () => {
      const store = useMeetingsStore()
      await store.fetchMeetings()
    })

    it('should calculate correct totals', () => {
      const store = useMeetingsStore()

      expect(store.stats.total).toBeGreaterThan(0)
      expect(store.stats.upcoming).toBeGreaterThan(0)
      expect(store.stats.live).toBeGreaterThan(0)
      expect(store.stats.historical).toBeGreaterThan(0)

      // Sum should equal total
      const sum = store.stats.upcoming + store.stats.live + store.stats.historical
      expect(sum).toBe(store.stats.total)
    })

    it('should update filtered count when filters change', () => {
      const store = useMeetingsStore()

      const initialFiltered = store.stats.filtered

      store.setFilters({ statuses: ['upcoming'] })

      expect(store.stats.filtered).toBeLessThan(initialFiltered)
      expect(store.stats.filtered).toBe(store.stats.upcoming)
    })
  })

  describe('selectedMeeting', () => {
    beforeEach(async () => {
      const store = useMeetingsStore()
      await store.fetchMeetings()
    })

    it('should select a meeting', () => {
      const store = useMeetingsStore()
      const meeting = store.meetings[0]

      store.selectMeeting(meeting)

      expect(store.selectedMeeting).toEqual(meeting)
    })

    it('should clear selection', () => {
      const store = useMeetingsStore()
      const meeting = store.meetings[0]

      store.selectMeeting(meeting)
      expect(store.selectedMeeting).not.toBeNull()

      store.selectMeeting(null)
      expect(store.selectedMeeting).toBeNull()
    })
  })

  describe('availableCommittees getter', () => {
    beforeEach(async () => {
      const store = useMeetingsStore()
      await store.fetchMeetings()
    })

    it('should return unique sorted committees', () => {
      const store = useMeetingsStore()

      expect(store.availableCommittees).toBeInstanceOf(Array)
      expect(store.availableCommittees.length).toBeGreaterThan(0)

      // Should be sorted
      const sorted = [...store.availableCommittees].sort()
      expect(store.availableCommittees).toEqual(sorted)

      // Should be unique
      const unique = Array.from(new Set(store.availableCommittees))
      expect(store.availableCommittees).toEqual(unique)
    })
  })
})
