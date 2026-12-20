import { FUNNEL, FUNNEL_STAGES, type FunnelId, type PeriodId } from '../domain/data'
import { fmt, funnelPerDay, getPeriod } from '../domain/calc'
import { monthGen } from '../domain/format'
import { Insight, Section, Segmented } from './ui'

const OPTIONS: { id: FunnelId; label: string }[] = [
  { id: 'warm', label: 'Тёплые контакты' },
  { id: 'hot', label: 'Горячие заявки' },
]

export function Funnel({
  funnel,
  onFunnel,
  period,
}: {
  funnel: FunnelId
  onFunnel: (f: FunnelId) => void
  period: PeriodId
}) {
  const f = FUNNEL[funnel]
  const perDay = funnelPerDay(funnel, period)
  const p = getPeriod(period)
  const stages = [{ label: funnel === 'warm' ? 'Новые тёплые контакты' : 'Новые горячие заявки', value: 100 }].concat(
    FUNNEL_STAGES.map((label, i) => ({ label, value: f.values[i] })),
  )
  const ratio = FUNNEL.hot.values[2] / FUNNEL.warm.values[2]

  return (
    <Section
      id="funnel"
      step="3 · Воронка"
      title="Горячая заявка доходит до оплаты в 6 раз чаще"
      lead={`Из 100 входящих и в штуках за день ${monthGen(p.label)}. Месяц меняется переключателем в блоке «Поток».`}
      aside={<Segmented label="Тип воронки" value={funnel} onChange={onFunnel} options={OPTIONS} />}
    >
      <div className="funnel-grid">
        <ol className={`funnel card funnel--${funnel}`} aria-live="polite">
          {stages.map((st, i) => {
            const prev = i > 0 ? stages[i - 1].value : null
            return (
              <li key={st.label} className="funnel__step">
                <div className="funnel__text">
                  <span className="funnel__label">{st.label}</span>
                  <span className="funnel__nums">
                    <b>{st.value}</b> из 100 · ≈ {fmt(perDay[i], perDay[i] >= 20 ? 0 : 1)} в день
                  </span>
                </div>
                <div className="funnel__track">
                  <div className="funnel__bar" style={{ width: `${st.value}%` }} />
                </div>
                {prev !== null && (
                  <span className="funnel__conv">
                    {Math.round((st.value / prev) * 100)}% от предыдущего этапа
                  </span>
                )}
              </li>
            )
          })}
        </ol>

        <div className="card funnel-compare">
          <h3>Полностью оплатили за 14 дней</h3>
          <div className="duo">
            <button
              type="button"
              className={`duo__item duo__item--warm${funnel === 'warm' ? ' is-active' : ''}`}
              onClick={() => onFunnel('warm')}
              aria-pressed={funnel === 'warm'}
            >
              <span className="duo__value">{FUNNEL.warm.values[2]}</span>
              <span className="duo__label">из 100 тёплых</span>
            </button>
            <button
              type="button"
              className={`duo__item duo__item--hot${funnel === 'hot' ? ' is-active' : ''}`}
              onClick={() => onFunnel('hot')}
              aria-pressed={funnel === 'hot'}
            >
              <span className="duo__value">{FUNNEL.hot.values[2]}</span>
              <span className="duo__label">из 100 горячих</span>
            </button>
          </div>
          <p className="muted">
            Горячая заявка оплачивается в {fmt(ratio)} раза чаще. За день {monthGen(p.label)} {p.hot} горячих дают ≈{' '}
            {fmt(funnelPerDay('hot', period)[3])} полных оплат, а {p.warm} тёплых — ≈ {fmt(funnelPerDay('warm', period)[3])}: заявок
            в {fmt(p.warm / p.hot, 0)} раз меньше, а оплат всего в{' '}
            {fmt(funnelPerDay('warm', period)[3] / funnelPerDay('hot', period)[3])} раза меньше.
          </p>
          <Insight tone="good">
            Горячие заявки — первая очередь: ответ за 15 минут и лучшие менеджеры. Тёплые можно квалифицировать автоматикой, но
            разговор должен вести человек.
          </Insight>
        </div>
      </div>
    </Section>
  )
}
