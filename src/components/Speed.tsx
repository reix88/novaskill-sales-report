import { OUTSOURCE, SPEED } from '../domain/data'
import { fmt, staffing } from '../domain/calc'
import { formatMinutes } from '../domain/format'
import { Insight, Section } from './ui'

const s = staffing()

const RATES = [
  { label: 'Получают ответ за 15 минут', value: SPEED.within15min, tone: 'bad' },
  { label: 'Получают ответ за 3 рабочих часа', value: SPEED.within3workHours, tone: 'bad' },
  { label: 'Сообщения, где сначала отвечает только автоматика', value: SPEED.autoOnly, tone: 'warn' },
] as const

export function Speed() {
  const phoneShare = OUTSOURCE.phoneMinutesPerManager / 60 / OUTSOURCE.activityHoursPerManager
  return (
    <Section
      id="speed"
      step="2 · Подрядчик"
      title="Людей хватает, скорости нет"
      lead="Скорость первого ответа и загрузка аутсорсинговой команды за июнь–август."
    >
      <div className="speed-grid">
        <div className="card">
          <div className="median">
            <span className="median__label">Медиана первого касания</span>
            <span className="median__value">{formatMinutes(SPEED.medianFirstTouchMin)}</span>
            <span className="median__note">Половина клиентов ждёт дольше. Заявка из вечернего пика при таком сроке получает ответ ночью или на следующий день.</span>
          </div>
          <ul className="rates">
            {RATES.map((r) => (
              <li key={r.label}>
                <div className="rates__row">
                  <span>{r.label}</span>
                  <b>{Math.round(r.value * 100)}%</b>
                </div>
                <div className="meter" aria-hidden="true">
                  <div className={`meter__fill meter__fill--${r.tone}`} style={{ width: `${r.value * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3>Команда подрядчика</h3>
          <div className="compare">
            <div className="compare__item">
              <span className="compare__value">{fmt(OUTSOURCE.perShift)}</span>
              <span className="compare__label">менеджера в смене сейчас</span>
            </div>
            <span className="compare__vs">против</span>
            <div className="compare__item compare__item--good">
              <span className="compare__value">{s.perShift}</span>
              <span className="compare__label">нужно по расчёту</span>
            </div>
          </div>
          <table className="facts-table">
            <tbody>
              <tr>
                <th scope="row">Менеджеров в штате</th>
                <td>{OUTSOURCE.managers}</td>
              </tr>
              <tr>
                <th scope="row">Попыток звонка на человека</th>
                <td>{OUTSOURCE.callsPerManager} в день</td>
              </tr>
              <tr>
                <th scope="row">Сообщений на человека</th>
                <td>{OUTSOURCE.messagesPerManager} в день</td>
              </tr>
              <tr>
                <th scope="row">Телефон, включая гудки</th>
                <td>{OUTSOURCE.phoneMinutesPerManager} мин в день</td>
              </tr>
              <tr>
                <th scope="row">Зафиксированная активность</th>
                <td>{fmt(OUTSOURCE.activityHoursPerManager)} ч в день</td>
              </tr>
            </tbody>
          </table>
          <p className="muted small">
            На разговоры и гудки уходит около {Math.round(phoneShare * 100)}% активного времени; остальное — переписка, в которой
            человек часто подключается уже после автоответа.
          </p>
        </div>
      </div>
      <Insight tone="warn">
        Численность не спасает: у подрядчика в смене на {fmt(OUTSOURCE.perShift - s.perShift)} человека больше расчётного, но
        ответ занимает часы, а первой отвечает автоматика. Узкое место в графике смен и правилах обработки, а ими полноценно
        управляют только в своей команде.
      </Insight>
    </Section>
  )
}
