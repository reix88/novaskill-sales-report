import { OUTSOURCE, PERIODS, SPEED } from '../domain/data'
import { fmt, staffing } from '../domain/calc'
import { formatMinutes } from '../domain/format'

const s = staffing()
const growth = PERIODS[2].warm / PERIODS[0].warm

export function Hero({ onShowRecommendation }: { onShowRecommendation: () => void }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__main">
        <p className="eyebrow eyebrow--light">Решение за 30 секунд</p>
        <h1 id="hero-title">
          Собственный отдел продаж нужен. <span className="hero__accent">Переходить поэтапно, за 3 месяца.</span>
        </h1>
        <p className="hero__lead">
          Людей у подрядчика хватает: {fmt(OUTSOURCE.perShift)} в смене при расчётных {s.perShift}. Не хватает скорости:
          первый ответ клиент ждёт в среднем {formatMinutes(SPEED.medianFirstTouchMin)}, а 64% контактов приходят вечером.
          Свой отдел из {s.withReserve} человек с вечерними сменами закрывает обычные дни, подрядчик остаётся страховкой на
          запуски.
        </p>
        <div className="hero__actions">
          <button type="button" className="btn btn--primary" onClick={onShowRecommendation}>
            Показать рекомендацию
          </button>
          <a className="btn btn--ghost" href="#capacity">
            Проверить расчёт штата
          </a>
        </div>
      </div>

      <dl className="hero__facts">
        <div className="fact fact--accent">
          <dt>Свой штат</dt>
          <dd>
            <b>{s.withReserve}</b> человек
          </dd>
          <p>
            {s.fiveTwo} по графику 5/2 и резерв на отпуска, болезни и пики
          </p>
        </div>
        <div className="fact">
          <dt>В каждой смене</dt>
          <dd>
            <b>{s.perShift}</b> менеджеров
          </dd>
          <p>48 ч полезной работы ÷ 7 ч на человека</p>
        </div>
        <div className="fact fact--bad">
          <dt>Первый ответ сейчас</dt>
          <dd>
            <b>{formatMinutes(SPEED.medianFirstTouchMin)}</b>
          </dd>
          <p>медиана; за 15 минут отвечают только {Math.round(SPEED.within15min * 100)}%</p>
        </div>
        <div className="fact">
          <dt>Поток за лето</dt>
          <dd>
            <b>×{fmt(growth)}</b>
          </dd>
          <p>
            {PERIODS[0].warm} → {PERIODS[2].warm} тёплых контактов в день
          </p>
        </div>
      </dl>
    </section>
  )
}
