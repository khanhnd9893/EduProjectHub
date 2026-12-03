import { Link, useSearchParams } from 'react-router-dom'
import GradesPage from '../grades/GradesPage.jsx'
import ReportsPage from './ReportsPage.jsx'

function ReportsWorkspace() {
  const [searchParams] = useSearchParams()
  const showGrades = searchParams.get('tab') === 'grades'

  return (
    <>
      <nav className="reports-sections" aria-label="Báo cáo và điểm tổng kết">
        <Link to="/reports" aria-current={!showGrades ? 'page' : undefined}>Báo cáo</Link>
        <Link to="/reports?tab=grades" aria-current={showGrades ? 'page' : undefined}>Điểm tổng kết</Link>
      </nav>
      {showGrades ? <GradesPage /> : <ReportsPage />}
    </>
  )
}

export default ReportsWorkspace
