import { describe, expect, it } from 'vitest'
import { FUNNEL, PERIODS } from './data'
import { plural, WARM_FORMS } from './format'
import { funnelPerDay, growth, loadFor, managersNeeded, staffing, statusOf, usefulHours } from './calc'

describe('расчёт штата', () => {
  const s = staffing()
  it('48 ч ÷ 7 ч → 7 менеджеров в смене', () => {
    expect(s.perShiftExact).toBeCloseTo(6.857, 2)
    expect(s.perShift).toBe(7)
    expect(s.shiftsPerWeek).toBe(49)
  })
  it('6 смен на человека → 9, график 5/2 → 10, с резервом → 12', () => {
    expect(s.sixDayExact).toBeCloseTo(8.17, 2)
    expect(s.sixDay).toBe(9)
    expect(s.fiveTwoExact).toBeCloseTo(9.8, 5)
    expect(s.fiveTwo).toBe(10)
    expect(s.withReserve).toBe(12)
  })
})

describe('нагрузка и статус', () => {
  it('48 часов привязаны к августовскому потоку', () => {
    expect(usefulHours(176)).toBe(48)
    expect(usefulHours(92)).toBeCloseTo(25.09, 2)
  })
  it('7 человек в августе — баланс, 6 — дефицит, 9 — резерв', () => {
    expect(loadFor(176, 7).status).toBe('balance')
    expect(loadFor(176, 6).status).toBe('deficit')
    expect(loadFor(176, 9).status).toBe('reserve')
  })
  it('у подрядчика 9,2 в смене — резерв по часам', () => {
    expect(loadFor(176, 9.2).status).toBe('reserve')
    expect(loadFor(176, 9.2).callsPerManager).toBeCloseTo(96, 5)
    expect(loadFor(176, 9.2).messagesPerManager).toBeCloseTo(118, 5)
  })
  it('границы статусов', () => {
    expect(statusOf(1.0)).toBe('balance')
    expect(statusOf(1.01)).toBe('deficit')
    expect(statusOf(0.85)).toBe('balance')
    expect(statusOf(0.84)).toBe('reserve')
  })
  it('день запуска требует 17 в смене, пик — 27', () => {
    expect(Math.ceil(managersNeeded(420))).toBe(17)
    expect(Math.ceil(managersNeeded(690))).toBe(27)
  })
})

describe('поток и воронка', () => {
  it('в августе 9,8 тёплого на одну горячую', () => {
    const aug = PERIODS[2]
    expect(aug.warm / aug.hot).toBeCloseTo(9.8, 1)
  })
  it('рост к предыдущему месяцу', () => {
    expect(growth('jun', 'warm')).toBeNull()
    expect(growth('aug', 'warm')).toBeCloseTo(176 / 127 - 1, 5)
  })
  it('воронка: этапы убывают, горячие в 6 раз лучше', () => {
    for (const f of Object.values(FUNNEL)) {
      expect([...f.values].sort((a, b) => b - a)).toEqual(f.values)
    }
    expect(FUNNEL.hot.values[2] / FUNNEL.warm.values[2]).toBeGreaterThan(6)
  })
  it('воронка в штуках за день', () => {
    expect(funnelPerDay('hot', 'aug')).toEqual([18, 18 * 0.82, 18 * 0.61, 18 * 0.43])
  })
})

describe('склонения', () => {
  it('тёплые контакты', () => {
    expect(plural(1, WARM_FORMS)).toBe('тёплый контакт')
    expect(plural(92, WARM_FORMS)).toBe('тёплых контакта')
    expect(plural(127, WARM_FORMS)).toBe('тёплых контактов')
    expect(plural(111, WARM_FORMS)).toBe('тёплых контактов')
    expect(plural(176, WARM_FORMS)).toBe('тёплых контактов')
  })
})
