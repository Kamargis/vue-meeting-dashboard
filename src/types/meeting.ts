export type MeetingStatus = 'upcoming' | 'live' | 'historical'

export type CommitteeType =
  | 'Environment'
  | 'Finance'
  | 'Health'
  | 'Education'
  | 'Technology'

export interface Meeting {
  id: string
  title: string
  committee: CommitteeType
  eventDateStart: string
  eventDateEnd: string
  location: string
  description: string
  status: MeetingStatus
  attendees: number
  agendaItems: string[]
}

export interface MeetingFilters {
  search: string
  statuses: MeetingStatus[]
  committees: CommitteeType[]
  dateRange: {
    start: string | null
    end: string | null
  }
}

export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string }

export interface ChartDataPoint {
  date: string
  count: number
  committee?: CommitteeType
}
