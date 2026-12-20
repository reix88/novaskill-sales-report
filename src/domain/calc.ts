import { FUNNEL, LAUNCH, OUTSOURCE, PERIODS, STAFFING, type FunnelId, type PeriodId } from './data'

/** Сценарии нагрузки: три месяца + дни запуска */
export type ScenarioId = PeriodId | 'launch' | 'peak'

export interface Scenario {
  id: ScenarioId
  label: string
  /** Тёплых контактов в день */
  warm: number
  note?: string
}

const aug = PERIODS.find((p) => p.id === 'aug')!

export const SCENARIOS: Scenario[] = [
  ...PERIODS.map((p) => ({ id: p.id, label: p.label, warm: p.warm })),
  { id: 'launch', label: 'День запуска', warm: LAUNCH.warmAvg, note: 'в среднем' },
  { id: 'peak', label: 'Пик запуска', warm: LAUNCH.warmPeak, note: 'максимум' },
]

export function getPeriod(id: PeriodId) {
  return PERIODS.find((p) => p.id === id)!
}

export function getScenario(id: ScenarioId) {
  return SCENARIOS.find((s) => s.id === id)!
}

/**
 * Часов полезной работы в день. 48 ч дано для текущего (августовского) потока;
 * для других сценариев считаем пропорционально числу тёплых контактов.
 */
export function usefulHours(warmPerDay: number): number {
  return (STAFFING.usefulHoursPerDay * warmPerDay) / aug.warm
}

/** Сколько менеджеров нужно в смене (не округлено) */
export function managersNeeded(warmPerDay: number): number {
  return usefulHours(warmPerDay) / STAFFING.usefulHoursPerShift
}

export type LoadStatus = 'deficit' | 'balance' | 'reserve'

export interface Load {
  /** Полезных часов на одного менеджера в смену */
  hoursPerManager: number
  /** Загрузка относительно 7 полезных часов, 1 = 100% */
  utilization: number
  status: LoadStatus
  contactsPerManager: number
  /** Попыток звонка и сообщений на человека — масштабируем от фактических у подрядчика */
  callsPerManager: number
  messagesPerManager: number
}

/** Границы статуса: больше 100% — дефицит, 85–100% — баланс, меньше 85% — резерв */
export const THRESHOLDS = { deficit: 1, reserve: 0.85 }

export function statusOf(utilization: number): LoadStatus {
  if (utilization > THRESHOLDS.deficit) return 'deficit'
  if (utilization >= THRESHOLDS.reserve) return 'balance'
  return 'reserve'
}

export function loadFor(warmPerDay: number, managersInShift: number): Load {
  const hours = usefulHours(warmPerDay)
  const hoursPerManager = hours / managersInShift
  const utilization = hoursPerManager / STAFFING.usefulHoursPerShift
  // Подрядчик при августовском потоке и 9,2 в смене делает 96 звонков и 118 сообщений на человека.
  const scale = (warmPerDay / aug.warm) * (OUTSOURCE.perShift / managersInShift)
  return {
    hoursPerManager,
    utilization,
    status: statusOf(utilization),
    contactsPerManager: warmPerDay / managersInShift,
    callsPerManager: OUTSOURCE.callsPerManager * scale,
    messagesPerManager: OUTSOURCE.messagesPerManager * scale,
  }
}

export interface Staffing {
  /** 48 / 7 */
  perShiftExact: number
  perShift: number
  /** Человеко-смен в неделю */
  shiftsPerWeek: number
  /** При 6 сменах на сотрудника */
  sixDayExact: number
  sixDay: number
  /** При графике 5/2 */
  fiveTwoExact: number
  fiveTwo: number
  /** С резервом */
  withReserveExact: number
  withReserve: number
}

export function staffing(hoursPerDay = STAFFING.usefulHoursPerDay): Staffing {
  const perShiftExact = hoursPerDay / STAFFING.usefulHoursPerShift
  const perShift = Math.ceil(perShiftExact)
  const shiftsPerWeek = perShift * STAFFING.departmentDays
  const sixDayExact = shiftsPerWeek / STAFFING.employeeShifts
  const fiveTwoExact = shiftsPerWeek / STAFFING.fiveTwoShifts
  const fiveTwo = Math.ceil(fiveTwoExact)
  const withReserveExact = fiveTwo * (1 + STAFFING.reserve)
  return {
    perShiftExact,
    perShift,
    shiftsPerWeek,
    sixDayExact,
    sixDay: Math.ceil(sixDayExact),
    fiveTwoExact,
    fiveTwo,
    withReserveExact,
    withReserve: Math.ceil(withReserveExact),
  }
}

/** Абсолютные числа воронки в день для выбранного периода */
export function funnelPerDay(funnel: FunnelId, period: PeriodId): number[] {
  const p = getPeriod(period)
  const base = funnel === 'warm' ? p.warm : p.hot
  return [base, ...FUNNEL[funnel].values.map((v) => (base * v) / 100)]
}

/** Изменение к предыдущему месяцу, доля (0.38 = +38%) */
export function growth(period: PeriodId, key: 'warm' | 'hot'): number | null {
  const idx = PERIODS.findIndex((p) => p.id === period)
  if (idx <= 0) return null
  return PERIODS[idx][key] / PERIODS[idx - 1][key] - 1
}

const nf1 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1, minimumFractionDigits: 0 })
const nf0 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

export const fmt = (n: number, digits: 0 | 1 = 1) => (digits === 0 ? nf0 : nf1).format(n)
export const pct = (share: number) => `${nf0.format(share * 100)}%`
export const signedPct = (share: number) => `${share >= 0 ? '+' : '−'}${nf0.format(Math.abs(share) * 100)}%`
