import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { REASONS, VERDICT, launchNeed, peakNeed, s } from '../domain/recommendation'
import { Section } from './ui'

const PLAN = [
  {
    when: 'Месяц 1',
    title: 'Горячие заявки — своей команде',
    text: 'Нанять 5 менеджеров и руководителя группы. Вечерняя смена 14:30–23:00 берёт все горячие заявки с ответом до 15 минут. Тёплые пока ведёт подрядчик.',
  },
  {
    when: 'Месяц 2',
    title: `Команда до ${s.fiveTwo} человек`,
    text: 'Перевести тёплые контакты. Автоматика только здоровается и передаёт диалог человеку. В смене 2 человека днём и 5 вечером.',
  },
  {
    when: 'Месяц 3',
    title: `Резерв до ${s.withReserve} человек`,
    text: `Отказаться от подрядчика в обычные дни. На запуски, когда в смене нужно ${launchNeed}–${peakNeed} человек, оставить договор на почасовую помощь или временный пул.`,
  },
]

const METRICS = [
  'Ответ за 15 минут: сейчас 6% всех обращений, цель для горячих заявок — не меньше 80%.',
  'Медиана первого касания: сейчас 8 ч 40 мин, цель — до 15 минут вечером.',
  'Полная оплата за 14 дней из 100 горячих: сейчас 43, держать не ниже.',
]

export function Decision() {
  return (
    <Section
      id="decision"
      step="5 · Решение"
      title={VERDICT}
      lead={`Свой отдел: ${s.withReserve} человек (${s.fiveTwo} по графику 5/2 и резерв), ${s.perShift} менеджеров в каждой смене, упор на вечер.`}
      className="decision"
    >
      <div className="reasons">
        {REASONS.map((r, i) => (
          <article key={r.title} className="reason">
            <span className="reason__n">{i + 1}</span>
            <h3>{r.title}</h3>
            <p>{r.text}</p>
          </article>
        ))}
      </div>

      <h3 className="plan__title">Как переходить</h3>
      <ol className="plan">
        {PLAN.map((p) => (
          <li key={p.when} className="plan__step">
            <span className="plan__when">{p.when}</span>
            <b>{p.title}</b>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>

      <div className="watch">
        <h3>Что отслеживать</h3>
        <ul>
          {METRICS.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <p className="muted small">
          Риск: в дни запуска нужно {launchNeed} менеджеров в смене в среднем и до {peakNeed} на пике — столько держать в штате
          невыгодно, поэтому пики закрываются внешней помощью и приоритетом горячих заявок.
        </p>
      </div>
    </Section>
  )
}

export interface RecommendationHandle {
  open: () => void
}

/** Модальное окно с короткой рекомендацией. Нативный <dialog>: фокус, Esc и затемнение работают из коробки. */
export const RecommendationDialog = forwardRef<RecommendationHandle>(function RecommendationDialog(_, ref) {
  const dialog = useRef<HTMLDialogElement>(null)
  useImperativeHandle(ref, () => ({ open: () => dialog.current?.showModal() }))

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    // Клик по затемнению закрывает окно
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close()
    }
    d.addEventListener('click', onClick)
    return () => d.removeEventListener('click', onClick)
  }, [])

  const goToPlan = () => {
    dialog.current?.close()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('decision')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <dialog ref={dialog} className="modal" aria-labelledby="modal-title">
      <div className="modal__body">
        <p className="eyebrow">Рекомендация</p>
        <h2 id="modal-title">{VERDICT}</h2>
        <p className="modal__lead">
          Собственный отдел из <b>{s.withReserve} человек</b>: {s.fiveTwo} по графику 5/2 и резерв. {s.perShift} менеджеров в
          каждой смене, большая часть — вечером.
        </p>
        <ul className="modal__reasons">
          {REASONS.map((r) => (
            <li key={r.title}>
              <b>{r.title}.</b> {r.text}
            </li>
          ))}
        </ul>
        <div className="modal__actions">
          <button type="button" className="btn btn--primary" onClick={goToPlan}>
            Открыть план перехода
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => dialog.current?.close()}>
            Закрыть
          </button>
        </div>
      </div>
      <button type="button" className="modal__x" aria-label="Закрыть" onClick={() => dialog.current?.close()}>
        ×
      </button>
    </dialog>
  )
})
