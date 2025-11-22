import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          접근 권한 없음
        </h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
          @ggh.goe.go.kr 이메일 주소만 이 포털에 접근할 수 있습니다.
        </p>
        <Button asChild className="mt-8">
          <Link href="/login">로그인으로 돌아가기</Link>
        </Button>
      </div>
    </div>
  )
}
