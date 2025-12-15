import { useRoute, useLocation } from 'wouter'
import { trpc } from '@/lib/trpc'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Calendar, DollarSign, MapPin, Users, Briefcase, Heart, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

export default function OfferDetailPage() {
  const [, params] = useRoute('/offers/:id')
  const [, setLocation] = useLocation()
  const offerId = params?.id ? parseInt(params.id) : 0

  const [message, setMessage] = useState('')
  const [showApplicationForm, setShowApplicationForm] = useState(false)

  const { data: offer, isLoading } = trpc.offers.getById.useQuery({ id: offerId })
  const { data: myApplications } = trpc.applications.myApplications.useQuery()

  const createApplicationMutation = trpc.applications.create.useMutation({
    onSuccess: () => {
      toast.success('応募が完了しました！')
      setShowApplicationForm(false)
      setMessage('')
    },
    onError: (err: any) => {
      toast.error(err.message || '応募に失敗しました')
    },
  })

  const hasApplied = myApplications?.some(app => app.offerId === offerId)

  const handleApply = () => {
    if (!message.trim()) {
      toast.error('応募メッセージを入力してください')
      return
    }

    createApplicationMutation.mutate({
      offerId,
      message,
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  if (!offer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-600">案件が見つかりませんでした</p>
            <Button onClick={() => setLocation('/dashboard')} className="mt-4">
              ダッシュボードに戻る
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 案件詳細 */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <Badge variant="outline" className="text-lg px-4 py-1">
                    {offer.category}
                  </Badge>
                  <Badge className={
                    offer.status === 'open' ? 'bg-green-100 text-green-800' :
                    offer.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }>
                    {offer.status === 'open' ? '募集中' :
                     offer.status === 'in_progress' ? '進行中' :
                     offer.status === 'completed' ? '完了' : '終了'}
                  </Badge>
                </div>
                <CardTitle className="text-3xl mb-4">{offer.title}</CardTitle>
                <CardDescription className="text-base text-gray-700 whitespace-pre-wrap">
                  {offer.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 報酬 */}
                <div className="flex items-center gap-3 p-4 bg-indigo-50 rounded-lg">
                  <DollarSign className="w-6 h-6 text-indigo-600" />
                  <div>
                    <p className="text-sm text-gray-600">報酬</p>
                    <p className="text-2xl font-bold text-indigo-600">
                      ¥{offer.reward.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* 締切 */}
                {offer.deadline && (
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">締切</p>
                      <p className="font-medium">{new Date(offer.deadline).toLocaleDateString('ja-JP')}</p>
                    </div>
                  </div>
                )}

                {/* ターゲット情報 */}
                {(offer.targetRegions || offer.targetAgeMin || offer.targetGenders || offer.targetOccupations || offer.targetInterests) && (
                  <div className="border-t pt-6">
                    <h4 className="font-semibold text-lg mb-4">対象者</h4>
                    <div className="space-y-3">
                      {offer.targetRegions && (
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-gray-600">対象地域</p>
                            <p className="font-medium">{offer.targetRegions}</p>
                          </div>
                        </div>
                      )}
                      {(offer.targetAgeMin || offer.targetAgeMax) && (
                        <div className="flex items-start gap-3">
                          <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-gray-600">対象年齢</p>
                            <p className="font-medium">
                              {offer.targetAgeMin && offer.targetAgeMax
                                ? `${offer.targetAgeMin}歳 〜 ${offer.targetAgeMax}歳`
                                : offer.targetAgeMin
                                ? `${offer.targetAgeMin}歳以上`
                                : `${offer.targetAgeMax}歳以下`}
                            </p>
                          </div>
                        </div>
                      )}
                      {offer.targetOccupations && (
                        <div className="flex items-start gap-3">
                          <Briefcase className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-gray-600">対象職業</p>
                            <p className="font-medium">{offer.targetOccupations}</p>
                          </div>
                        </div>
                      )}
                      {offer.targetInterests && (
                        <div className="flex items-start gap-3">
                          <Heart className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-gray-600">対象趣向</p>
                            <p className="font-medium">{offer.targetInterests}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 応募フォーム */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-xl sticky top-8">
              <CardHeader>
                <CardTitle>応募する</CardTitle>
                <CardDescription>
                  この案件に応募します
                </CardDescription>
              </CardHeader>
              <CardContent>
                {hasApplied ? (
                  <Alert>
                    <AlertDescription>
                      この案件にはすでに応募済みです
                    </AlertDescription>
                  </Alert>
                ) : offer.status !== 'open' ? (
                  <Alert>
                    <AlertDescription>
                      この案件は現在募集していません
                    </AlertDescription>
                  </Alert>
                ) : !showApplicationForm ? (
                  <Button
                    onClick={() => setShowApplicationForm(true)}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    応募する
                  </Button>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="message">応募メッセージ</Label>
                      <Textarea
                        id="message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="応募理由や自己PRを入力してください"
                        rows={6}
                        className="mt-2"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowApplicationForm(false)
                          setMessage('')
                        }}
                        className="flex-1"
                      >
                        キャンセル
                      </Button>
                      <Button
                        onClick={handleApply}
                        disabled={createApplicationMutation.isPending}
                        className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                      >
                        {createApplicationMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            送信中...
                          </>
                        ) : (
                          '送信'
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
