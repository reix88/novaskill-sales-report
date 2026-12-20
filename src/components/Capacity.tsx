import type { CSSProperties } from 'react'
import { OUTSOURCE, STAFFING } from '../domain/data'
import {
  SCENARIOS,
  THRESHOLDS,
  fmt,
  getScenario,
  loadFor,
  managersNeeded,
  staffing,
  usefulHours,
  type LoadStatus,
  type ScenarioId,
} from '../domain/calc'
import { WARM_FORMS, plural } from '../domain/format'
import { Section, Segmented } from './ui'

const s = staffing()
export const MIN_MANAGERS = 3
export const MAX_MANAGERS = 30

const STATUS: Record<LoadStatus, { label: string; icon: string; text: (hours: string) => string }> = {
  deficit: {
    label: 'Дефицит',
    icon: '▲',
    text: (h) => `На человека приходится ${h} ч полезной работы при норме 7 ч. Заявки будут копиться и ждать ответа.`,
  },
  balance: {
    label: 'Баланс',
    icon: '●',
    text: (h) => `${h} ч из 7 возможных: отдел успевает без заметного простоя.`,
  },
  reserve: {
    label: 'Резерв',
    icon: '▼',
    text: (h) => `${h} ч из 7 возможных: есть запас на рост потока и пики, но часть смены простаивает.`,
  },
}

interface Props {
  scenario: ScenarioId
  onScenario: (id: ScenarioId) => void
  managers: number
  onManagers: (n: number) => void
}

export function Capacity({ scenario, onScenario, managers, onManagers }: Props) {
  const sc = getScenario(scenario)
  const load = loadFor(sc.warm, managers)
  const need = Math.ceil(managersNeeded(sc.warm) - 1e-9)
  const st = STATUS[load.status]
  const util = Math.round(load.utilization * 100)
  const scale = 200 // шкала загрузки, %
  const pos = (v: number) => `${Math.min(v, scale) / scale * 100}%`
  const outsourceUtil = loadFor(sc.warm, OUTSOURCE.perShift).utilization * 100

  return (
    <Section
      id="capacity"
      step="4 · Штат"
      title="Сколько менеджеров нужно"
      lead={`Расчёт по допущениям: ${STAFFING.usefulHoursPerDay} ч полезной работы в день при августовском потоке, ${STAFFING.usefulHoursPerShift} полезных часов на менеджера за смену, отдел без выходных.`}
    >
      <div className="capacity-grid">
        <ol className="card calc">
          <CalcStep
            n="1"
            title="Расчётная потребность в смене"
            formula={`${STAFFING.usefulHoursPerDay} ч ÷ ${STAFFING.usefulHoursPerShift} ч = ${fmt(s.perShiftExact)}`}
            result={`${s.perShift} менеджеров`}
          />
          <CalcStep
            n="2"
            title="Смен в неделю, отдел работает 7 дней"
            formula={`${s.perShift} × ${STAFFING.departmentDays} дней`}
            result={`${s.shiftsPerWeek} смен`}
          />
          <CalcStep
            n="3"
            title="Штат при 6 сменах на сотрудника"
            formula={`${s.shiftsPerWeek} ÷ ${STAFFING.employeeShifts} = ${fmt(s.sixDayExact)}`}
            result={`${s.sixDay} человек`}
          />
          <CalcStep
            n="4"
            title="Базовый штат при графике 5/2"
            formula={`${s.shiftsPerWeek} ÷ ${STAFFING.fiveTwoShifts} = ${fmt(s.fiveTwoExact)}`}
            result={`${s.fiveTwo} человек`}
          />
          <CalcStep
            n="5"
            title="С резервом на отпуска, болезни и пики"
            formula={`${s.fiveTwo} × ${fmt(1 + STAFFING.reserve)} (≈8% отпуска, 5% болезни, 7% запуски и рост)`}
            result={`${s.withReserve} человек`}
            accent
          />
          <li className="calc__note">
            График 6 смен в неделю на человека экономит одну ставку, но держать людей на 6-дневке постоянно рискованно: растёт
            выгорание и текучесть. Поэтому базой взят 5/2.
          </li>
        </ol>

        <div className="card sim">
          <h3>Сценарий нагрузки</h3>
          <Segmented
            label="Сценарий нагрузки"
            size="sm"
            value={scenario}
            onChange={onScenario}
            options={SCENARIOS.map((x) => ({ id: x.id, label: x.label }))}
          />
          <p className="sim__context">
            {sc.warm} {plural(sc.warm, WARM_FORMS)} в день{sc.note ? ` (${sc.note})` : ''} → {fmt(usefulHours(sc.warm), 0)} ч работы → нужно{' '}
            <b>{need}</b> в смене
          </p>

          <div className="slider">
            <label htmlFor="managers" className="slider__label">
              Менеджеров в смене
              <output htmlFor="managers" className="slider__value">
                {managers}
              </output>
            </label>
            <div className="slider__row">
              <button
                type="button"
                className="step-btn"
                aria-label="Убрать менеджера"
                onClick={() => onManagers(Math.max(MIN_MANAGERS, managers - 1))}
                disabled={managers <= MIN_MANAGERS}
              >
                −
              </button>
              <input
                id="managers"
                type="range"
                min={MIN_MANAGERS}
                max={MAX_MANAGERS}
                step={1}
                value={managers}
                onChange={(e) => onManagers(Number(e.target.value))}
                aria-valuetext={`${managers} менеджеров, ${st.label.toLowerCase()}`}
                style={{ '--fill': `${((managers - MIN_MANAGERS) / (MAX_MANAGERS - MIN_MANAGERS)) * 100}%` } as CSSProperties}
              />
              <button
                type="button"
                className="step-btn"
                aria-label="Добавить менеджера"
                onClick={() => onManagers(Math.min(MAX_MANAGERS, managers + 1))}
                disabled={managers >= MAX_MANAGERS}
              >
                +
              </button>
            </div>
            <div className="slider__presets">
              <button type="button" className="chip" onClick={() => onManagers(need)} disabled={need > MAX_MANAGERS}>
                Сколько нужно: {need}
              </button>
              <button type="button" className="chip" onClick={() => onManagers(9)}>
                Как у подрядчика: ≈9
              </button>
            </div>
          </div>

          <div className={`status status--${load.status}`} aria-live="polite">
            <div className="status__head">
              <span className="status__badge">
                <span aria-hidden="true">{st.icon}</span> {st.label}
              </span>
              <span className="status__util">загрузка {util}%</span>
            </div>
            <div className="load" aria-hidden="true">
              <div className="load__zones">
                <span className="z z--reserve" style={{ width: pos(THRESHOLDS.reserve * 100) }} />
                <span className="z z--balance" style={{ width: `calc(${pos(THRESHOLDS.deficit * 100)} - ${pos(THRESHOLDS.reserve * 100)})` }} />
                <span className="z z--deficit" />
              </div>
              <span className="load__marker" style={{ left: pos(util) }} />
              <span className="load__ref" style={{ left: pos(outsourceUtil) }} title="Подрядчик, 9,2 в смене" />
              <div className="load__ticks">
                <span style={{ left: pos(0) }}>0%</span>
                <span className="t-end" style={{ left: pos(85) }}>85%</span>
                <span className="t-start" style={{ left: pos(100) }}>100%</span>
                <span style={{ left: pos(200) }}>200%+</span>
              </div>
            </div>
            <p className="status__text">{st.text(fmt(load.hoursPerManager))}</p>
            <dl className="per-person">
              <div>
                <dt>Полезных часов на человека</dt>
                <dd>{fmt(load.hoursPerManager)} ч</dd>
              </div>
              <div>
                <dt>Контактов на человека</dt>
                <dd>{fmt(load.contactsPerManager, 0)}</dd>
              </div>
              <div>
                <dt>Звонков на человека*</dt>
                <dd>≈ {fmt(load.callsPerManager, 0)}</dd>
              </div>
              <div>
                <dt>Сообщений на человека*</dt>
                <dd>≈ {fmt(load.messagesPerManager, 0)}</dd>
              </div>
            </dl>
            <p className="muted small">
              * от фактических 96 попыток звонка и 118 сообщений у подрядчика при 9,2 в смене, пропорционально потоку. Резерв —
              загрузка ниже 85%, баланс — 85–100%, дефицит — выше 100%. Пунктир на шкале — подрядчик с 9,2 в смене.
            </p>
          </div>
        </div>
      </div>
    </Section>
  )
}

function CalcStep({
  n,
  title,
  formula,
  result,
  accent,
}: {
  n: string
  title: string
  formula: string
  result: string
  accent?: boolean
}) {
  return (
    <li className={`calc__step${accent ? ' calc__step--accent' : ''}`}>
      <span className="calc__n" aria-hidden="true">
        {n}
      </span>
      <div className="calc__body">
        <span className="calc__title">{title}</span>
        <span className="calc__formula">{formula}</span>
      </div>
      <span className="calc__result">{result}</span>
    </li>
  )
}
