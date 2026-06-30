import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import { useTheme } from '@/stores/theme-context'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

function useChartColors() {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return {
    primary: isDark ? 'rgb(74, 222, 128)' : 'rgb(22, 163, 74)',
    primaryFill: isDark ? 'rgba(74, 222, 128, 0.1)' : 'rgba(22, 163, 74, 0.1)',
    secondary: isDark ? 'rgb(96, 165, 250)' : 'rgb(37, 99, 235)',
    secondaryFill: isDark ? 'rgba(96, 165, 250, 0.1)' : 'rgba(37, 99, 235, 0.1)',
    grid: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)',
    text: isDark ? 'rgb(212, 212, 216)' : 'rgb(113, 113, 122)',
  }
}

interface ChartDataset {
  label: string
  data: number[]
  color?: string
}

interface LineChartProps {
  labels: string[]
  datasets: ChartDataset[]
  height?: number
  yAxisLabel?: string
  fill?: boolean
}

export function LineChartComponent({
  labels,
  datasets,
  height = 300,
  yAxisLabel,
  fill = true,
}: LineChartProps) {
  const colors = useChartColors()

  const chartData = {
    labels,
    datasets: datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      borderColor: ds.color ?? (i === 0 ? colors.primary : colors.secondary),
      backgroundColor: ds.color
        ? `${ds.color}20`
        : i === 0
          ? colors.primaryFill
          : colors.secondaryFill,
      fill,
      tension: 0.4,
      pointRadius: 3,
      pointHoverRadius: 5,
    })),
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { color: colors.text } },
    },
    scales: {
      x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
      y: {
        grid: { color: colors.grid },
        ticks: { color: colors.text },
        title: yAxisLabel ? { display: true, text: yAxisLabel, color: colors.text } : undefined,
      },
    },
  }

  return (
    <div style={{ height }}>
      <Line data={chartData} options={options} />
    </div>
  )
}

interface BarChartProps {
  labels: string[]
  datasets: ChartDataset[]
  height?: number
  stacked?: boolean
}

export function BarChartComponent({
  labels,
  datasets,
  height = 300,
  stacked = false,
}: BarChartProps) {
  const colors = useChartColors()

  const chartData = {
    labels,
    datasets: datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      backgroundColor: ds.color ?? (i === 0 ? colors.primary : colors.secondary),
      borderRadius: 4,
    })),
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { color: colors.text } },
    },
    scales: {
      x: {
        stacked,
        grid: { color: colors.grid },
        ticks: { color: colors.text },
      },
      y: {
        stacked,
        grid: { color: colors.grid },
        ticks: { color: colors.text },
      },
    },
  }

  return (
    <div style={{ height }}>
      <Bar data={chartData} options={options} />
    </div>
  )
}

interface DoughnutChartProps {
  labels: string[]
  data: number[]
  colors?: string[]
  height?: number
}

export function DoughnutChartComponent({
  labels,
  data,
  colors: customColors,
  height = 250,
}: DoughnutChartProps) {
  const colors = useChartColors()
  const palette = customColors ?? [
    colors.primary,
    colors.secondary,
    'rgb(251, 191, 36)',
    'rgb(239, 68, 68)',
    'rgb(168, 85, 247)',
  ]

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: palette.slice(0, data.length),
        borderWidth: 0,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right' as const, labels: { color: colors.text, padding: 12 } },
    },
    cutout: '65%',
  }

  return (
    <div style={{ height }}>
      <Doughnut data={chartData} options={options} />
    </div>
  )
}
