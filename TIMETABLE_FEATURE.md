# 시간표 기능 (Timetable Feature)

## 개요

컴시간알리미 연동을 위한 오늘의 시간표 페이지가 추가되었습니다.

## 주요 기능

### 1. 날짜 선택
- **좌우 화살표**로 날짜 이동
- **오늘 표시**: 현재 날짜에는 "오늘" 배지 표시
- **오늘로 돌아가기** 버튼으로 빠른 이동

### 2. 학급 선택
- **학년**: 1~3학년 선택
- **반**: 1~10반 선택
- 선택 후 "시간표 보기" 버튼 클릭

### 3. 시간표 표시
- **교시별 과목**: 1~7교시 과목 정보
- **교사 정보**: 담당 선생님 이름
- **시간 정보**: 각 교시별 시작/종료 시간
- **현재 수업 강조**: 현재 진행 중인 교시는 파란색으로 강조 표시

### 4. 주말 처리
- 주말(토요일, 일요일)에는 "주말에는 수업이 없습니다" 메시지 표시

## 교시별 시간표

| 교시 | 시작 시간 | 종료 시간 |
|------|----------|----------|
| 1교시 | 08:50 | 09:40 |
| 2교시 | 09:50 | 10:40 |
| 3교시 | 10:50 | 11:40 |
| 4교시 | 11:50 | 12:40 |
| 5교시 | 13:30 | 14:20 |
| 6교시 | 14:30 | 15:20 |
| 7교시 | 15:30 | 16:20 |

## 페이지 경로

- **URL**: `/app/timetable`
- **접근**: 메인 대시보드 헤더의 "시간표" 버튼 클릭

## 파일 위치

- **페이지**: [app/app/timetable/page.tsx](app/app/timetable/page.tsx)
- **네비게이션**: [app/app/page.tsx](app/app/page.tsx) (헤더에 시간표 버튼 추가)

## 현재 상태

### ✅ 구현된 기능
- 날짜 선택 및 네비게이션
- 학년/반 선택 UI
- 교시별 시간표 표시
- 현재 교시 자동 강조
- 주말 처리
- 반응형 디자인
- 한국어 UI

### 🔄 샘플 데이터 사용 중
현재는 **샘플 데이터**를 표시합니다. 실제 컴시간알리미 연동을 위해서는 다음이 필요합니다:

## 컴시간알리미 API 연동 방법

### 1. 필요한 정보
- **학교 코드**: 컴시간알리미에서 발급받은 학교 고유 코드
- **API 키**: 학교별 API 인증 키
- **학교 지역**: 시/도 및 교육청 정보

### 2. 환경 변수 설정

`.env.local` 파일에 다음 추가:
```bash
NEXT_PUBLIC_COMCIGAN_SCHOOL_CODE=your-school-code
NEXT_PUBLIC_COMCIGAN_API_KEY=your-api-key
```

### 3. API 통합 가이드

[app/app/timetable/page.tsx](app/app/timetable/page.tsx)의 `fetchTimetable` 함수를 수정:

```typescript
const fetchTimetable = async () => {
  setLoading(true)
  setError(null)

  try {
    // 컴시간알리미 API 호출
    const response = await fetch(
      `https://comcigan-api-endpoint.com/timetable?` +
      `school=${process.env.NEXT_PUBLIC_COMCIGAN_SCHOOL_CODE}&` +
      `grade=${grade}&` +
      `class=${classNum}&` +
      `date=${currentDate.toISOString().split('T')[0]}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_COMCIGAN_API_KEY}`
        }
      }
    )

    if (!response.ok) throw new Error('시간표 조회 실패')

    const data = await response.json()
    setTimetable(data)
  } catch (err: any) {
    setError('시간표를 불러오는데 실패했습니다: ' + err.message)
  } finally {
    setLoading(false)
  }
}
```

### 4. 데이터 구조

컴시간알리미 API 응답을 다음 형식으로 변환:

```typescript
interface TimetableData {
  grade: number        // 학년
  class: number        // 반
  day: string         // 요일 (예: "월요일")
  date: string        // 날짜 (예: "2025. 1. 22.")
  periods: Period[]   // 교시별 정보
}

interface Period {
  period: number       // 교시 (1~7)
  subject: string      // 과목명
  teacher: string      // 교사명
  classroom?: string   // 교실 (선택사항)
}
```

## 사용 예시

1. **메인 대시보드**에서 "시간표" 버튼 클릭
2. **학년**과 **반** 선택 (예: 1학년 1반)
3. **시간표 보기** 버튼 클릭
4. 오늘의 시간표 확인
5. 화살표로 다른 날짜 시간표 확인

## 향후 개선 사항

### 기능 추가
- [ ] 실제 컴시간알리미 API 연동
- [ ] 주간 시간표 보기
- [ ] 교사별 시간표 보기
- [ ] 시간표 즐겨찾기 (자주 보는 학급 저장)
- [ ] 시간표 PDF 내보내기
- [ ] 시간표 변경 알림

### UI/UX 개선
- [ ] 교시 시작/종료 알림
- [ ] 남은 시간 카운트다운
- [ ] 과목별 색상 코딩
- [ ] 특별 시간표 표시 (시험 기간, 행사 등)
- [ ] 모바일 최적화

## 기술 스택

- **Next.js 16**: App Router, Server Components
- **TypeScript**: 타입 안전성
- **Tailwind CSS**: 스타일링
- **shadcn/ui**: UI 컴포넌트 (Card, Button, Input, Label)
- **Lucide React**: 아이콘
- **Supabase**: 인증

## 스크린샷 설명

### 학급 선택 화면
- 날짜 선택 (좌우 화살표)
- 학년/반 입력 필드
- 시간표 보기 버튼

### 시간표 표시 화면
- 교시별 카드 형태 표시
- 현재 교시는 파란색 강조
- 과목명, 교사명, 시간 정보 포함

### 주말 화면
- "주말에는 수업이 없습니다" 메시지
- 달력 아이콘과 함께 안내

## 문의

컴시간알리미 API 연동에 대한 문의는 컴시간알리미 공식 사이트를 참조하세요.

---

**참고**: 현재 버전은 샘플 데이터를 사용하여 UI/UX를 테스트할 수 있습니다.
