import { useEffect } from 'react'
import { useLocation } from 'wouter'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LogIn, Briefcase } from 'lucide-react'
import { getLoginUrl } from '@/const'
import { useAuth } from '@/_core/hooks/useAuth'

export default function LoginPage() {
  const [, setLocation] = useLocation()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (user) {
      setLocation('/dashboard')
    }
  }, [user, setLocation])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <p className="text-gray-600">読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* ロゴ・タイトル */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Briefcase className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Monitor Platform</h1>
          <p className="text-gray-600">クラウドソーシング・案件マッチング</p>
        </div>

        {/* ログインカード */}
        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">ログイン</CardTitle>
            <CardDescription className="text-center">
              Manusアカウントでログインしてください
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => window.location.href = getLoginUrl()}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              <LogIn className="mr-2 h-4 w-4" />
              Manusでログイン
            </Button>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                ログインすることで、利用規約とプライバシーポリシーに同意したものとみなされます
              </p>
            </div>
          </CardContent>
        </Card>

        {/* フッター */}
        <div className="mt-8 text-center text-gray-500 text-xs">
          <p>© 2025 Monitor Platform. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
