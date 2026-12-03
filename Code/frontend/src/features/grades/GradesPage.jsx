import { useEffect, useState } from 'react'
import PageHeading from '../../components/PageHeading.jsx'
import reportApi from '../../api/reportApi.js'

function GradesPage() {
  const [grades, setGrades] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    reportApi
      .listReportScores()
      .then((result) => {
        if (active) {
          setGrades(result)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Không thể tải điểm số.')
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <section className="dashboard-page">
      <PageHeading
        title="Điểm tổng kết báo cáo"
        description="Trung bình các đợt đã chấm của nhóm, tính theo phiên bản nộp mới nhất. Không bao gồm điểm bảo vệ."
        status={isLoading ? 'Đang tải' : error ? 'Không thể tải' : `${grades.length} kết quả`}
      />
      {error && <p className="alert-error" role="alert">{error}</p>}
      {isLoading ? (
        <p role="status">Đang tải điểm số...</p>
      ) : error ? null : grades.length ? (
        <div className="grade-grid">
          {grades.map((grade) => (
            <article
              className="workspace-panel grade-card"
              key={grade.groupId}
            >
              <p className="eyebrow">Điểm báo cáo của nhóm</p>
              <h2>{grade.groupName}</h2>
              <strong className="grade-score">{Number(grade.totalScore).toFixed(2)} / 10</strong>
              <p className="muted">{grade.gradedReports} đợt đã được chấm</p>
            </article>
          ))}
        </div>
      ) : (
        <section className="workspace-panel">
          Chưa có điểm báo cáo ở phiên bản nộp mới nhất.
        </section>
      )}
    </section>
  )
}

export default GradesPage
