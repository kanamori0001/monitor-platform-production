import { useAuth } from '@/_core/hooks/useAuth'
import { trpc } from '@/lib/trpc'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useLocation } from 'wouter'
import { ArrowLeft, User, Mail, Phone, MapPin, Briefcase, Heart, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react'

export default function ProfilePage() {
  const { user } = useAuth()
  const [, setLocation] = useLocation()
  
  const { data: profile } = trpc.user.getProfile.useQuery()
  const { data: myApplications } = trpc.applications.myApplications.useQuery()
  const { data: myEarnings } = trpc.earnings.myEarnings.useQuery()

  const totalEarnings = myEarnings?.reduce((sum, earning) => sum + earning.amount, 0) || 0
  const approvedApplications = myApplications?.filter(app => app.status === 'approved' || app.status === 'completed').length || 0
  const pendingApplications = myApplications?.filter(app => app.status === 'pending').length || 0
  const rejectedApplications = myApplications?.filter(app => app.status === 'rejected').length || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => setLocation('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            ダッシュボードに戻る
          </Button>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* プロフィールヘッダー */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {profile?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{profile?.name || 'ユーザー'}</h1>
                <p className="text-gray-600">{profile?.email}</p>
              </div>
            </div>
            <Button
              onClick={() => setLocation('/profile-setup')}
              variant="outline"
            >
              プロフィールを編集
            </Button>
          </div>

          {/* 統計カード */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">総獲得報酬</p>
                    <p className="text-xl font-bold">¥{totalEarnings.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">承認済み</p>
                    <p className="text-xl font-bold">{approvedApplications}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-yellow-600" />
                  <div>
                    <p className="text-sm text-gray-600">審査中</p>
                    <p className="text-xl font-bold">{pendingApplications}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <XCircle className="w-8 h-8 text-red-600" />
                  <div>
                    <p className="text-sm text-gray-600">不採用</p>
                    <p className="text-xl font-bold">{rejectedApplications}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 基本情報 */}
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>基本情報</CardTitle>
                <CardDescription>あなたのプロフィール情報</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">お名前</p>
                    <p className="font-medium">{profile?.name || '未設定'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">メールアドレス</p>
                    <p className="font-medium">{profile?.email || '未設定'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">電話番号</p>
                    <p className="font-medium">{profile?.phone || '未設定'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">地域</p>
                    <p className="font-medium">{profile?.region || '未設定'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">年齢 / 性別</p>
                    <p className="font-medium">
                      {profile?.age ? `${profile.age}歳` : '未設定'} / {
                        profile?.gender === 'male' ? '男性' :
                        profile?.gender === 'female' ? '女性' :
                        profile?.gender === 'other' ? 'その他' :
                        profile?.gender === 'prefer_not_to_say' ? '回答しない' :
                        '未設定'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">職業</p>
                    <p className="font-medium">{profile?.occupation || '未設定'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Heart className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">趣向・興味</p>
                    <p className="font-medium">{profile?.interests || '未設定'}</p>
                  </div>
                </div>

                {profile?.bio && (
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">自己紹介</p>
                      <p className="font-medium whitespace-pre-wrap">{profile.bio}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 応募履歴 */}
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>最近の応募</CardTitle>
                <CardDescription>あなたの応募履歴</CardDescription>
              </CardHeader>
              <CardContent>
                {myApplications && myApplications.length > 0 ? (
                  <div className="space-y-4">
                    {myApplications.slice(0, 5).map((application) => (
                      <div key={application.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">案件 #{application.offerId}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(application.createdAt).toLocaleDateString('ja-JP')}
                          </p>
                        </div>
                        <Badge className={
                          application.status === 'approved' || application.status === 'completed' ? 'bg-green-100 text-green-800' :
                          application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }>
                          {application.status === 'approved' ? '承認済み' :
                           application.status === 'completed' ? '完了' :
                           application.status === 'pending' ? '審査中' :
                           '不採用'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-8">まだ応募していません</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 報酬履歴 */}
          <Card className="border-0 shadow-xl mt-8">
            <CardHeader>
              <CardTitle>報酬履歴</CardTitle>
              <CardDescription>獲得した報酬の一覧</CardDescription>
            </CardHeader>
            <CardContent>
              {myEarnings && myEarnings.length > 0 ? (
                <div className="space-y-3">
                  {myEarnings.map((earning) => (
                    <div key={earning.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium">案件 #{earning.offerId}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(earning.createdAt).toLocaleDateString('ja-JP')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-green-600">
                          +¥{earning.amount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-center py-8">まだ報酬がありません</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
