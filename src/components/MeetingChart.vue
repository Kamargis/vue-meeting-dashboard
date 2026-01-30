<template>
  <v-card>
    <v-card-title>Meetings Timeline</v-card-title>
    <v-card-text>
      <v-chart
        class="chart"
        :option="chartOption"
        autoresize
      />
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from 'echarts/components'
import type { Meeting, CommitteeType } from '@/types/meeting'

use([
  CanvasRenderer,
  BarChart,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
])

interface Props {
  meetings: Meeting[]
}

const props = defineProps<Props>()

const chartOption = computed(() => {
  const dateMap = new Map<string, Map<CommitteeType, number>>()

  props.meetings.forEach((meeting) => {
    const date = new Date(meeting.eventDateStart).toISOString().split('T')[0]!

    if (!dateMap.has(date)) {
      dateMap.set(date, new Map())
    }

    const committeeMap = dateMap.get(date)!
    committeeMap.set(
      meeting.committee,
      (committeeMap.get(meeting.committee) || 0) + 1
    )
  })

  const sortedDates = Array.from(dateMap.keys()).sort()

  const committees = Array.from(
    new Set(props.meetings.map((m) => m.committee))
  ).sort()

  const series = committees.map((committee) => ({
    name: committee,
    type: 'bar',
    stack: 'total',
    data: sortedDates.map((date) => {
      const committeeMap = dateMap.get(date)
      return committeeMap?.get(committee) || 0
    }),
  }))

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: {
      data: committees,
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: sortedDates.map((date) => {
        const d = new Date(date)
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }),
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
    },
    series,
  }
})
</script>

<style scoped>
.chart {
  height: 400px;
  width: 100%;
}
</style>
