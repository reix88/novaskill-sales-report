import { useState } from 'react'
import { LAUNCH, PERIODS, TIMING, type PeriodId } from '../domain/data'
import { fmt, getPeriod, growth, managersNeeded, signedPct, usefulHours } from '../domain/calc'
import { WARM_FORMS, monthDat, monthGen, plural } from '../domain/format'
import { Insight, Section, Segmented } from './ui'

interface Bar {
  id: string
  label: string
  value: number
  kind: 'month' | 'launch'
  note: string
}

const BARS: Bar[] = [
  ...PERIODS.map((p) => ({
    id: p.id,
    label: p.label,
    value: p.warm,
    kind: 'month' as const,
    note: `${p.hot} горячих заявок в день`,
  })),
  { id: 'launch', label: 'Запуск, в среднем', value: LAUNCH.warmAvg, kind: 'launch', note: `пик длится ~${LAUNCH.days} дня` },
  { id: 'peak', label: 'Запуск, пик', value: LAUNCH.warmPeak, kind: 'launch', note: `до ${LAUNCH.hotPeak} горячих заявок за день` },
]
const MAX = 700
const TICKS = [0, 175, 350, 525, 700]

export function Flow({ period, onPeriod }: { period: PeriodId; onPeriod: (p: PeriodId) => void }) {
  const p = getPeriod(period)
  const gWarm = growth(period, 'warm')
  const gHot = growth(period, 'hot')
  const prev = PERIODS[PERIODS.findIndex((x) => x.id === period) - 1]
  const hours = usefulHours(p.warm)
  const evening = p.warm * TIMING.eveningShare
  const [hover, setHover] = useState<string | null>(null)

  return (
    <Section
      id="flow"
      step="1 · Поток"
      title="Поток вырос почти вдвое, и большая часть приходит вечером"
      lead="Выберите месяц: показатели и график пересчитаются."
      aside={
        <Segmented
          label="Период"
          value={period}
          onChange={onPeriod}
          options={PERIODS.map((x) => ({ id: x.id, label: x.label }))}
        />
      }
    >
      <div className="kpis" aria-live="polite">
        <Kpi
          label="Тёплых контактов в день"
          value={fmt(p.warm, 0)}
          delta={gWarm === null ? 'первый месяц наблюдений' : `${signedPct(gWarm)} к ${monthDat(prev.label)}`}
          tone="warm"
        />
        <Kpi
          label="Горячих заявок в день"
          value={fmt(p.hot, 0)}
          delta={gHot === null ? 'первый месяц наблюдений' : `${signedPct(gHot)} к ${monthDat(prev.label)}`}
          tone="hot"
        />
        <Kpi label="Тёплых на 1 горячую" value={fmt(p.warm / p.hot)} delta="контактов на одну заявку" />
        <Kpi
          label="Полезной работы в день"
          value={`${fmt(hours, 0)} ч`}
          delta={`≈ ${fmt(managersNeeded(p.warm))} менеджера в смене`}
        />
      </div>

      <div className="flow-grid">
        <figure className="card chart">
          <figcaption className="chart__title">
            Тёплых контактов в день
            <span className="legend">
              <span className="legend__item">
                <i className="swatch swatch--month" /> обычный день
              </span>
              <span className="legend__item">
                <i className="swatch swatch--launch" /> день запуска
              </span>
            </span>
          </figcaption>
          <div className="bars" role="list">
            <div className="bars__grid" aria-hidden="true">
              {TICKS.map((t) => (
                <span key={t} style={{ bottom: `${(t / MAX) * 100}%` }}>
                  {t}
                </span>
              ))}
            </div>
            {BARS.map((b) => {
              const active = b.id === period
              const shown = hover === b.id
              return (
                <div
                  key={b.id}
                  role="listitem"
                  className={`bars__col${active ? ' is-active' : ''}${b.kind === 'launch' ? ' is-launch' : ''}`}
                  onMouseEnter={() => setHover(b.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(b.id)}
                  onBlur={() => setHover(null)}
                  onClick={() => b.kind === 'month' && onPeriod(b.id as PeriodId)}
                  tabIndex={0}
                  aria-label={`${b.label}: ${b.value} ${plural(b.value, WARM_FORMS)} в день, ${b.note}`}
                >
                  <div className="bars__track">
                    <span className="bars__value">{b.value}</span>
                    <div className="bars__bar" style={{ height: `${(b.value / MAX) * 100}%` }} />
                    {shown && (
                      <div className="tip" role="tooltip">
                        <b>{b.label}</b>
                        <span>
                          {b.value} {plural(b.value, WARM_FORMS)}
                        </span>
                        <span>{b.note}</span>
                      </div>
                    )}
                  </div>
                  <span className="bars__label">{b.label}</span>
                </div>
              )
            })}
          </div>
          <p className="chart__note">
            В дни запуска поток в {fmt(LAUNCH.warmAvg / p.warm)} раза выше, чем в обычный день {monthGen(p.label)}, а на пике в{' '}
            {fmt(LAUNCH.warmPeak / p.warm)} раза.
          </p>
        </figure>

        <div className="card evening">
          <h3>Когда приходят контакты</h3>
          <div className="day" aria-hidden="true">
            <div className="day__track">
              <div className="day__window" style={{ left: `${(TIMING.windowFrom / 24) * 100}%`, width: `${((TIMING.windowTo - TIMING.windowFrom) / 24) * 100}%` }}>
                64%
              </div>
            </div>
            <div className="day__axis">
              <span>0:00</span>
              <span>6:00</span>
              <span>12:00</span>
              <span>18:30</span>
              <span>22:30</span>
            </div>
          </div>
          <p className="evening__big">
            <b>{fmt(evening, 0)}</b> из {p.warm} контактов {monthGen(p.label)} приходят с 18:30 до 22:30
          </p>
          <p className="muted">
            Это около {fmt(evening / 4, 0)} контактов в час: почти в 9 раз плотнее, чем в остальное время суток. Отдел работает 7 дней в
            неделю.
          </p>
          <Insight tone="warn">Вечер — главное окно продаж. Смены должны перекрывать его целиком.</Insight>
        </div>
      </div>
    </Section>
  )
}

function Kpi({ label, value, delta, tone }: { label: string; value: string; delta: string; tone?: 'warm' | 'hot' }) {
  return (
    <div className={`kpi${tone ? ` kpi--${tone}` : ''}`}>
      <span className="kpi__label">{label}</span>
      <span className="kpi__value">{value}</span>
      <span className="kpi__delta">{delta}</span>
    </div>
  )
}
