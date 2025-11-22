import { createClient } from '@/lib/supabase/server'
import { SchoolMap } from '@/components/school-map'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LogOut, School, Calendar } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const handleSignOut = async () => {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="border-b bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <School className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  학교 포털
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  환영합니다, {user.email?.split('@')[0]}님
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href="/app/timetable">
                  <Calendar className="h-4 w-4 mr-2" />
                  시간표
                </Link>
              </Button>
              <form action={handleSignOut}>
                <Button variant="outline" type="submit">
                  <LogOut className="h-4 w-4 mr-2" />
                  로그아웃
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              학교 지도 및 교실 예약
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              교실을 클릭하여 예약 현황을 확인하고 예약하세요
            </p>
          </div>

          <SchoolMap />
        </div>
      </main>
    </div>
  )
}
