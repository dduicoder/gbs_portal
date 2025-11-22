'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Clock, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Period {
  period: number
  subject: string
  teacher: string
  classroom?: string
}

interface TimetableData {
  grade: number
  class: number
  day: string
  date: string
  periods: Period[]
}

export default function TimetablePage() {
  const [grade, setGrade] = useState('1')
  const [classNum, setClassNum] = useState('1')
  const [timetable, setTimetable] = useState<TimetableData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const router = useRouter()
  const supabase = createClient()

  const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']
  const dayOfWeek = days[currentDate.getDay()]

  // 교시별 시간표
  const periodTimes = [
    { period: 1, start: '08:50', end: '09:40' },
    { period: 2, start: '09:50', end: '10:40' },
    { period: 3, start: '10:50', end: '11:40' },
    { period: 4, start: '11:50', end: '12:40' },
    { period: 5, start: '13:30', end: '14:20' },
    { period: 6, start: '14:30', end: '15:20' },
    { period: 7, start: '15:30', end: '16:20' },
  ]

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
    }
  }

  const fetchTimetable = async () => {
    setLoading(true)
    setError(null)

    try {
      // 컴시간알리미 API를 사용하여 시간표 가져오기
      // 실제 구현에서는 컴시간알리미 API 키와 학교 코드가 필요합니다
      // 여기서는 샘플 데이터를 사용합니다

      // 샘플 시간표 데이터 (실제로는 API에서 가져옴)
      const sampleTimetable: TimetableData = {
        grade: parseInt(grade),
        class: parseInt(classNum),
        day: dayOfWeek,
        date: currentDate.toLocaleDateString('ko-KR'),
        periods: generateSamplePeriods(currentDate.getDay())
      }

      // 시뮬레이션을 위한 딜레이
      await new Promise(resolve => setTimeout(resolve, 500))

      setTimetable(sampleTimetable)
    } catch (err: any) {
      setError('시간표를 불러오는데 실패했습니다: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const generateSamplePeriods = (dayOfWeek: number): Period[] => {
    // 주말이면 빈 배열 반환
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return []
    }

    const subjects = [
      { subject: '국어', teacher: '김선생' },
      { subject: '영어', teacher: '이선생' },
      { subject: '수학', teacher: '박선생' },
      { subject: '과학', teacher: '최선생' },
      { subject: '사회', teacher: '정선생' },
      { subject: '체육', teacher: '강선생' },
      { subject: '음악', teacher: '윤선생' },
    ]

    // 요일별로 다른 과목 배치
    const offset = dayOfWeek - 1
    return periodTimes.slice(0, 7).map((time, index) => ({
      period: time.period,
      subject: subjects[(index + offset) % subjects.length].subject,
      teacher: subjects[(index + offset) % subjects.length].teacher,
      classroom: `${grade}-${classNum}`,
    }))
  }

  const getCurrentPeriod = (): number | null => {
    const now = new Date()
    const currentTime = now.getHours() * 60 + now.getMinutes()

    for (const period of periodTimes) {
      const [startHour, startMin] = period.start.split(':').map(Number)
      const [endHour, endMin] = period.end.split(':').map(Number)
      const startTime = startHour * 60 + startMin
      const endTime = endHour * 60 + endMin

      if (currentTime >= startTime && currentTime <= endTime) {
        return period.period
      }
    }
    return null
  }

  const changeDate = (days: number) => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + days)
    setCurrentDate(newDate)
    setTimetable(null) // 날짜 변경 시 시간표 초기화
  }

  const isToday = () => {
    const today = new Date()
    return currentDate.toDateString() === today.toDateString()
  }

  const currentPeriod = isToday() ? getCurrentPeriod() : null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/app')}
            className="mb-4"
          >
            ← 메인으로 돌아가기
          </Button>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            오늘의 시간표
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            학년과 반을 선택하여 시간표를 확인하세요
          </p>
        </div>

        {/* 날짜 선택 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="icon"
                onClick={() => changeDate(-1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="text-center">
                <div className="flex items-center gap-2 justify-center mb-1">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <span className="text-xl font-semibold">
                    {currentDate.toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <span className="text-lg text-gray-600 dark:text-gray-400">
                  {dayOfWeek}
                  {isToday() && (
                    <span className="ml-2 text-sm text-blue-600 font-semibold">
                      오늘
                    </span>
                  )}
                </span>
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={() => changeDate(1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {!isToday() && (
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentDate(new Date())}
                >
                  오늘로 돌아가기
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 학년/반 선택 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>학급 선택</CardTitle>
            <CardDescription>시간표를 확인할 학년과 반을 선택하세요</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="grade">학년</Label>
                <Input
                  id="grade"
                  type="number"
                  min="1"
                  max="3"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="class">반</Label>
                <Input
                  id="class"
                  type="number"
                  min="1"
                  max="10"
                  value={classNum}
                  onChange={(e) => setClassNum(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={fetchTimetable}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? '불러오는 중...' : '시간표 보기'}
                </Button>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 시간표 표시 */}
        {timetable && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                {timetable.grade}학년 {timetable.class}반 시간표
              </CardTitle>
              <CardDescription>
                {timetable.date} ({timetable.day})
              </CardDescription>
            </CardHeader>
            <CardContent>
              {timetable.periods.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">주말에는 수업이 없습니다</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {timetable.periods.map((period) => {
                    const time = periodTimes.find(t => t.period === period.period)
                    const isCurrentPeriod = currentPeriod === period.period

                    return (
                      <div
                        key={period.period}
                        className={`p-4 rounded-lg border transition-all ${
                          isCurrentPeriod
                            ? 'bg-blue-50 border-blue-300 dark:bg-blue-900/20 dark:border-blue-700 shadow-md'
                            : 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className={`text-sm font-semibold px-2 py-1 rounded ${
                                isCurrentPeriod
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                              }`}>
                                {period.period}교시
                              </span>
                              {isCurrentPeriod && (
                                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 animate-pulse">
                                  ● 현재 수업
                                </span>
                              )}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                              {period.subject}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {period.teacher} 선생님
                              {period.classroom && ` • ${period.classroom}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="h-4 w-4" />
                            <span>{time?.start} - {time?.end}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 컴시간알리미 연동 안내 */}
        {!timetable && (
          <Card className="border-dashed">
            <CardContent className="pt-6">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-semibold mb-2">시간표를 확인하세요</h3>
                <p className="text-sm mb-4">
                  학년과 반을 선택한 후 '시간표 보기' 버튼을 클릭하세요
                </p>
                <div className="text-xs bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4 mt-4">
                  <p className="text-yellow-800 dark:text-yellow-300">
                    <strong>참고:</strong> 현재는 샘플 데이터를 표시합니다.<br/>
                    실제 컴시간알리미 연동을 위해서는 학교 코드와 API 키가 필요합니다.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
