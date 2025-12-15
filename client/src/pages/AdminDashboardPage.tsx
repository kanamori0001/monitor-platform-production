import { useAuth } from '@/_core/hooks/useAuth'
import { trpc } from '@/lib/trpc'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useLocation } from 'wouter'
import { Shield, Plus, Users, Briefcase, DollarSign, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [, setLocation] = useLocation()
  
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [reward, setReward] = useState('')
  const [targetRegions, setTargetRegions] = useState('')
  const [targetAgeMin, setTargetAgeMin] = useState('')
  const [targetAgeMax, setTargetAgeMax] = useState('')

  const { data: allOffers, refetch: refetchOffers } = trpc.offers.list.useQuery({})
  const { data: allApplications } = trpc.applications.myApplications.useQuery()

  const createOfferMutation = trpc.offers.create.useMutation({
    onSuccess: () => {
      toast.success('案件を作成しました！')
      setShowCreateDialog(false)
      resetForm()
      refetchOffers()
    },
    onError: (err: any) => {
      toast.error(err.message || '案件作成に失敗しました')
    },
  })

  const updateStatusMutation = trpc.applications.updateStatus.useMutation({
    onSuccess: () => {
      toast.success('ステータスを更新しました！')
    },
    onError: (err: any) => {
      toast.error(err.message || 'ステータス更新に失敗しました')
    },
  })

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setCategory('')
    setReward('')
    setTargetRegions('')
    setTargetAgeMin('')
    setTargetAgeMax('')
  }

  const handleCreateOffer = () => {
    if (!title || !description || !category || !reward) {
      toast.error('必須項目を入力してください')
      return
    }

    createOfferMutation.mutate({
      title,
      description,
      category,
      reward: parseInt(reward),
      targetRegions: targetRegions || undefined,
      targetAgeMin: targetAgeMin ? parseInt(targetAgeMin) : undefined,
      targetAgeMax: targetAgeMax ? parseInt(targetAgeMax) : undefined,
    })
  }

  const handleApprove = (applicationId: number, reward: number) => {
    updateStatusMutation.mutate({
      applicationId,
      status: 'approved',
      rewardPaid: reward,
    })
  }

  const handleReject = (applicationId: number) => {
    updateStatusMutation.mutate({
      applicationId,
      status: 'rejected',
    })
  }

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">アクセス権限がありません</h2>
            <p className="text-gray-600 mb-4">管理者のみがこのページにアクセスできます</p>
            <Button onClick={() => setLocation('/dashboard')}>
              ダッシュボードに戻る
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const pendingApplications = allApplications?.filter(app => app.status === 'pending') || []
  const totalOffers = allOffers?.length || 0
  const openOffers = allOffers?.filter(offer => offer.status === 'open').length || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">管理者ダッシュボード</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => setLocation('/dashboard')}>
                ユーザーダッシュボード
              </Button>
              <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                    <Plus className="w-4 h-4 mr-2" />
                    案件を作成
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>新規案件作成</DialogTitle>
                    <DialogDescription>
                      新しい案件を作成します
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">タイトル *</Label>
                      <Input
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="案件のタイトル"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">説明 *</Label>
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="案件の詳細説明"
                        rows={5}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category">カテゴリ *</Label>
                        <Select value={category} onValueChange={setCategory}>
                          <SelectTrigger>
                            <SelectValue placeholder="選択してください" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="survey">アンケート</SelectItem>
                            <SelectItem value="monitor">モニター</SelectItem>
                            <SelectItem value="review">レビュー</SelectItem>
                            <SelectItem value="data_entry">データ入力</SelectItem>
                            <SelectItem value="other">その他</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reward">報酬（円） *</Label>
                        <Input
                          id="reward"
                          type="number"
                          value={reward}
                          onChange={(e) => setReward(e.target.value)}
                          placeholder="1000"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="targetRegions">対象地域（カンマ区切り）</Label>
                      <Input
                        id="targetRegions"
                        value={targetRegions}
                        onChange={(e) => setTargetRegions(e.target.value)}
                        placeholder="例: kanto, kansai"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="targetAgeMin">対象年齢（最小）</Label>
                        <Input
                          id="targetAgeMin"
                          type="number"
                          value={targetAgeMin}
                          onChange={(e) => setTargetAgeMin(e.target.value)}
                          placeholder="18"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="targetAgeMax">対象年齢（最大）</Label>
                        <Input
                          id="targetAgeMax"
                          type="number"
                          value={targetAgeMax}
                          onChange={(e) => setTargetAgeMax(e.target.value)}
                          placeholder="65"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowCreateDialog(false)
                          resetForm()
                        }}
                        className="flex-1"
                      >
                        キャンセル
                      </Button>
                      <Button
                        onClick={handleCreateOffer}
                        disabled={createOfferMutation.isPending}
                        className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                      >
                        {createOfferMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            作成中...
                          </>
                        ) : (
                          '作成'
                        )}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-8">
        {/* 統計カード */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">総案件数</CardTitle>
              <Briefcase className="w-5 h-5 text-indigo-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalOffers}</div>
              <p className="text-xs text-gray-500 mt-1">{openOffers}件が募集中</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">審査待ち応募</CardTitle>
              <Clock className="w-5 h-5 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{pendingApplications.length}</div>
              <p className="text-xs text-gray-500 mt-1">承認が必要</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">総応募数</CardTitle>
              <Users className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{allApplications?.length || 0}</div>
              <p className="text-xs text-gray-500 mt-1">すべての応募</p>
            </CardContent>
          </Card>
        </div>

        {/* 審査待ち応募 */}
        <section className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">審査待ち応募</h3>
          {pendingApplications.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {pendingApplications.map((application) => (
                <Card key={application.id} className="border-0 shadow-lg">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge>案件 #{application.offerId}</Badge>
                          <Badge variant="outline">ユーザー #{application.userId}</Badge>
                        </div>
                        <p className="text-gray-700 mb-2">{application.message || '応募メッセージなし'}</p>
                        <p className="text-sm text-gray-500">
                          応募日: {new Date(application.createdAt).toLocaleDateString('ja-JP')}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          size="sm"
                          onClick={() => {
                            const offer = allOffers?.find(o => o.id === application.offerId)
                            if (offer) {
                              handleApprove(application.id, offer.reward)
                            }
                          }}
                          disabled={updateStatusMutation.isPending}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          承認
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(application.id)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          却下
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-0 shadow-lg">
              <CardContent className="pt-6 text-center py-12">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">審査待ちの応募はありません</p>
              </CardContent>
            </Card>
          )}
        </section>

        {/* 全案件一覧 */}
        <section>
          <h3 className="text-2xl font-bold text-gray-900 mb-6">全案件一覧</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allOffers?.map((offer) => (
              <Card key={offer.id} className="border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="outline">{offer.category}</Badge>
                    <Badge className={
                      offer.status === 'open' ? 'bg-green-100 text-green-800' :
                      offer.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }>
                      {offer.status}
                    </Badge>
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
                      size="sm"
                    >
                      詳細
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
