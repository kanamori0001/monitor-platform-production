import { useAuth } from '@/_core/hooks/useAuth'
import { trpc } from '@/lib/trpc'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useLocation } from 'wouter'
import { Briefcase, TrendingUp, Clock, Star, LogOut, User, Settings } from 'lucide-react'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const [, setLocation] = useLocation()
  
  const { data: profile } = trpc.user.getProfile.useQuery()
  const { data: recommendedOffers } = trpc.offers.recommended.useQuery({ limit: 6 })
  const { data: allOffers } = trpc.offers.list.useQuery({ status: 'open', limit: 10 })
  const { data: myApplications } = trpc.applications.myApplications.useQuery()
  const { data: myEarnings } = trpc.earnings.myEarnings.useQuery()

  const totalEarnings = myEarnings?.reduce((sum, earning) => sum + earning.amount, 0) || 0
  const pendingApplications = myApplications?.filter(app => app.status === 'pending').length || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Monitor Platform</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => setLocation('/profile')}
                className="flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                マイページ
              </Button>
              <Button
                variant="ghost"
                onClick={() => logout()}
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                ログアウト
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-8">
        {/* ウェルカムセクション */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            おかえりなさい、{profile?.name || user?.name || 'ゲスト'}さん
          </h2>
          <p className="text-gray-600">あなたにぴったりの案件を見つけましょう</p>
        </div>

        {/* 統計カード */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">総獲得報酬</CardTitle>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">¥{totalEarnings.toLocaleString()}</div>
              <p className="text-xs text-gray-500 mt-1">{myEarnings?.length || 0}件の案件完了</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">応募中の案件</CardTitle>
              <Clock className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{pendingApplications}</div>
              <p className="text-xs text-gray-500 mt-1">審査待ち</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">お勧め案件</CardTitle>
              <Star className="w-5 h-5 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{recommendedOffers?.length || 0}</div>
              <p className="text-xs text-gray-500 mt-1">あなたにマッチ</p>
            </CardContent>
          </Card>
        </div>

        {/* お勧め案件セクション */}
        {recommendedOffers && recommendedOffers.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Star className="w-6 h-6 text-yellow-500" />
                  あなたにお勧めの案件
                </h3>
                <p className="text-gray-600 mt-1">プロフィール情報に基づいて選ばれた案件です</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedOffers.map((offer) => (
                <Card key={offer.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                        お勧め
                      </Badge>
                      <Badge variant="outline">{offer.category}</Badge>
                    </div>
                    <CardTitle className="text-lg">{offer.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{offer.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-indigo-600">
                        ¥{offer.reward.toLocaleString()}
                      </div>
                      <Button
                        onClick={() => setLocation(`/offers/${offer.id}`)}
                        className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                      >
                        詳細を見る
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* 全案件一覧 */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">募集中の案件</h3>
              <p className="text-gray-600 mt-1">すべての募集中案件を表示しています</p>
            </div>
            <Button variant="outline" onClick={() => setLocation('/offers')}>
              すべて見る
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allOffers?.map((offer) => (
              <Card key={offer.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="outline">{offer.category}</Badge>
                    <Badge className="bg-green-100 text-green-800">{offer.status}</Badge>
                  </div>
                  <CardTitle className="text-lg">{offer.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{offer.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-indigo-600">
                      ¥{offer.reward.toLocaleString()}
                    </div>
                    <Button
                      onClick={() => setLocation(`/offers/${offer.id}`)}
                      variant="outline"
                    >
                      詳細を見る
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
