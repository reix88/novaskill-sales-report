/**
 * Все исходные цифры из тестового задания (вымышленная компания NovaSkill, июнь–август 2026).
 * Ничего не досчитано здесь — только данные. Расчёты в calc.ts.
 */

export type PeriodId = 'jun' | 'jul' | 'aug'

export interface Period {
  id: PeriodId
  label: string
  short: string
  /** Новые тёплые контакты в день */
  warm: number
  /** Горячие заявки в день */
  hot: number
}

export const PERIODS: Period[] = [
  { id: 'jun', label: 'Июнь', short: 'Июн', warm: 92, hot: 9 },
  { id: 'jul', label: 'Июль', short: 'Июл', warm: 127, hot: 14 },
  { id: 'aug', label: 'Август', short: 'Авг', warm: 176, hot: 18 },
]

/** Дни живого запуска */
export const LAUNCH = {
  warmAvg: 420,
  warmPeak: 690,
  hotPeak: 86,
  /** Обычно длится пиковая нагрузка, дней */
  days: 2,
}

/** Когда приходит поток */
export const TIMING = {
  /** Доля контактов с 18:30 до 22:30 */
  eveningShare: 0.64,
  windowFrom: 18.5,
  windowTo: 22.5,
  daysPerWeek: 7,
}

/** Текущая аутсорсинговая команда */
export const OUTSOURCE = {
  managers: 12,
  perShift: 9.2,
  callsPerManager: 96,
  messagesPerManager: 118,
  phoneMinutesPerManager: 128,
  activityHoursPerManager: 6.2,
}

/** Скорость обработки */
export const SPEED = {
  medianFirstTouchMin: 8 * 60 + 40,
  within15min: 0.06,
  within3workHours: 0.34,
  /** Доля входящих сообщений, на которые сначала отвечает только автоматика */
  autoOnly: 0.65,
}

export type FunnelId = 'warm' | 'hot'

export const FUNNEL_STAGES = ['Начали диалог', 'Оформили заказ или внесли деньги', 'Полностью оплатили за 14 дней']

/** Из 100 контактов / заявок */
export const FUNNEL: Record<FunnelId, { label: string; values: number[] }> = {
  warm: { label: 'Тёплые контакты', values: [64, 18, 7] },
  hot: { label: 'Горячие заявки', values: [82, 61, 43] },
}

/** Допущения для расчёта штата */
export const STAFFING = {
  /** Полезной работы в день при текущем (августовском) потоке, часов */
  usefulHoursPerDay: 48,
  /** Полезных часов одного менеджера за смену */
  usefulHoursPerShift: 7,
  /** Отдел работает дней в неделю */
  departmentDays: 7,
  /** Смен сотрудника в неделю (из допущений задания) */
  employeeShifts: 6,
  /** График 5/2 */
  fiveTwoShifts: 5,
  /** Резерв: отпуска (≈8%), болезни (≈5%), запуски и рост потока (≈7%) */
  reserve: 0.2,
}
