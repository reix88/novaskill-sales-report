import { FUNNEL, LAUNCH, OUTSOURCE, SPEED, TIMING } from './data'
import { fmt, managersNeeded, staffing } from './calc'
import { formatMinutes } from './format'

export const s = staffing()
export const launchNeed = Math.ceil(managersNeeded(LAUNCH.warmAvg))
export const peakNeed = Math.ceil(managersNeeded(LAUNCH.warmPeak))
const hotX = FUNNEL.hot.values[2] / FUNNEL.warm.values[2]

export const VERDICT = 'Да, переходить к собственному отделу, но поэтапно, за 3 месяца.'

export const REASONS = [
  {
    title: 'Проблема в скорости, а не в людях',
    text: `У подрядчика ${fmt(OUTSOURCE.perShift)} человека в смене при расчётных ${s.perShift}, но медиана первого ответа ${formatMinutes(SPEED.medianFirstTouchMin)}, а за 15 минут отвечают ${Math.round(SPEED.within15min * 100)}%.`,
  },
  {
    title: 'Продажи идут вечером',
    text: `${Math.round(TIMING.eveningShare * 100)}% контактов приходят с 18:30 до 22:30. Под это окно нужен свой график смен и правило «ответ за 15 минут».`,
  },
  {
    title: 'Горячие заявки дорого терять',
    text: `Из 100 горячих полностью оплачивают ${FUNNEL.hot.values[2]}, из 100 тёплых — ${FUNNEL.warm.values[2]}: в ${fmt(hotX)} раза больше. Медленный ответ бьёт прежде всего по ним.`,
  },
]
