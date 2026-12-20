import { useRef, useState } from 'react'
import type { FunnelId, PeriodId } from './domain/data'
import { staffing, type ScenarioId } from './domain/calc'
import { Hero } from './components/Hero'
import { Flow } from './components/Flow'
import { Speed } from './components/Speed'
import { Funnel } from './components/Funnel'
import { Capacity } from './components/Capacity'
import { Decision, RecommendationDialog, type RecommendationHandle } from './components/Decision'

const REPO_URL = 'https://github.com/reix88/novaskill-sales-report'

export default function App() {
  const [period, setPeriod] = useState<PeriodId>('aug')
  const [funnel, setFunnel] = useState<FunnelId>('hot')
  const [scenario, setScenario] = useState<ScenarioId>('aug')
  const [managers, setManagers] = useState(staffing().perShift)
  const dialog = useRef<RecommendationHandle>(null)
  const showRecommendation = () => dialog.current?.open()

  // Месяц в блоке «Поток» задаёт и сценарий нагрузки: всё на странице говорит об одном периоде.
  const changePeriod = (p: PeriodId) => {
    setPeriod(p)
    setScenario(p)
  }
  const changeScenario = (id: ScenarioId) => {
    setScenario(id)
    if (id === 'jun' || id === 'jul' || id === 'aug') setPeriod(id)
  }

  return (
    <>
      <a className="skip" href="#decision">
        К решению
      </a>
      <header className="topbar">
        <div className="topbar__inner">
          <span className="brand">
            <img className="brand__logo" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="32" height="32" />
            <span>
              <b>NovaSkill</b>
              <span className="brand__sub">Отдел продаж · июнь–август 2026</span>
            </span>
          </span>
          <nav className="topnav" aria-label="Разделы">
            <a href="#flow">Поток</a>
            <a href="#speed">Подрядчик</a>
            <a href="#funnel">Воронка</a>
            <a href="#capacity">Штат</a>
            <a href="#decision">Решение</a>
          </nav>
          <button type="button" className="btn btn--primary btn--sm" onClick={showRecommendation}>
            Рекомендация
          </button>
        </div>
      </header>

      <main className="page">
        <Hero onShowRecommendation={showRecommendation} />
        <Flow period={period} onPeriod={changePeriod} />
        <Speed />
        <Funnel funnel={funnel} onFunnel={setFunnel} period={period} />
        <Capacity scenario={scenario} onScenario={changeScenario} managers={managers} onManagers={setManagers} />
        <Decision />
      </main>

      <footer className="footer">
        <p>
          Данные условные: CRM, телефония и платформа курса NovaSkill, июнь–август 2026. Округления только для показа, расчёты идут
          по исходным цифрам.
        </p>
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          Исходный код и описание расчётов
        </a>
      </footer>

      <RecommendationDialog ref={dialog} />
    </>
  )
}
