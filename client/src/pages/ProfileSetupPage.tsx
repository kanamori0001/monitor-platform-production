import { useState } from 'react'
import { useLocation } from 'wouter'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, User, MapPin, Briefcase, Heart } from 'lucide-react'
import { trpc } from '@/lib/trpc'

export default function ProfileSetupPage() {
  const [, setLocation] = useLocation()
  const [region, setRegion] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [occupation, setOccupation] = useState('')
  const [interests, setInterests] = useState('')
  const [bio, setBio] = useState('')
  const [error, setError] = useState('')

  const updateProfileMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      setLocation('/dashboard')
    },
    onError: (err: any) => {
      setError(err.message || 'プロフィール更新に失敗しました')
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!region || !age || !gender || !occupation) {
      setError('必須項目を入力してください')
      return
    }

    updateProfileMutation.mutate({
      region,
      age: parseInt(age),
      gender: gender as 'male' | 'female' | 'other' | 'prefer_not_to_say',
      occupation,
      interests,
      bio,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <User className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">プロフィール設定</h1>
          <p className="text-gray-600">あなたに最適な案件をお勧めするために、プロフィールを設定してください</p>
        </div>

        {/* プロフィールフォーム */}
        <Card className="shadow-xl border-0">
          <CardHeader>
            <CardTitle>基本情報</CardTitle>
            <CardDescription>
              あなたの属性情報を入力してください（必須項目：地域、年齢、性別、職業）
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 地域 */}
                <div className="space-y-2">
                  <Label htmlFor="region" className="text-sm font-medium flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-indigo-600" />
                    地域 <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Select value={region} onValueChange={setRegion} required>
                    <SelectTrigger>
                      <SelectValue placeholder="選択してください" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hokkaido">北海道</SelectItem>
                      <SelectItem value="tohoku">東北</SelectItem>
                      <SelectItem value="kanto">関東</SelectItem>
                      <SelectItem value="chubu">中部</SelectItem>
                      <SelectItem value="kansai">関西</SelectItem>
                      <SelectItem value="chugoku">中国</SelectItem>
                      <SelectItem value="shikoku">四国</SelectItem>
                      <SelectItem value="kyushu">九州・沖縄</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 年齢 */}
                <div className="space-y-2">
                  <Label htmlFor="age" className="text-sm font-medium">
                    年齢 <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Input
                    id="age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="例: 25"
                    min="18"
                    max="100"
                    required
                  />
                </div>

                {/* 性別 */}
                <div className="space-y-2">
                  <Label htmlFor="gender" className="text-sm font-medium">
                    性別 <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Select value={gender} onValueChange={setGender} required>
                    <SelectTrigger>
                      <SelectValue placeholder="選択してください" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">男性</SelectItem>
                      <SelectItem value="female">女性</SelectItem>
                      <SelectItem value="other">その他</SelectItem>
                      <SelectItem value="prefer_not_to_say">回答しない</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 職業 */}
                <div className="space-y-2">
                  <Label htmlFor="occupation" className="text-sm font-medium flex items-center">
                    <Briefcase className="w-4 h-4 mr-2 text-indigo-600" />
                    職業 <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Select value={occupation} onValueChange={setOccupation} required>
                    <SelectTrigger>
                      <SelectValue placeholder="選択してください" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">学生</SelectItem>
                      <SelectItem value="office_worker">会社員</SelectItem>
                      <SelectItem value="freelancer">フリーランス</SelectItem>
                      <SelectItem value="self_employed">自営業</SelectItem>
                      <SelectItem value="part_time">パート・アルバイト</SelectItem>
                      <SelectItem value="homemaker">主婦・主夫</SelectItem>
                      <SelectItem value="retired">退職</SelectItem>
                      <SelectItem value="other">その他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* 趣向・興味 */}
              <div className="space-y-2">
                <Label htmlFor="interests" className="text-sm font-medium flex items-center">
                  <Heart className="w-4 h-4 mr-2 text-indigo-600" />
                  趣向・興味（カンマ区切り）
                </Label>
                <Input
                  id="interests"
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="例: テクノロジー, デザイン, マーケティング"
                />
                <p className="text-xs text-gray-500">
                  あなたの興味のある分野をカンマ区切りで入力してください
                </p>
              </div>

              {/* 自己紹介 */}
              <div className="space-y-2">
                <Label htmlFor="bio" className="text-sm font-medium">
                  自己紹介
                </Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="簡単な自己紹介を入力してください"
                  rows={4}
                />
              </div>

              {/* エラーメッセージ */}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* 送信ボタン */}
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation('/dashboard')}
                  className="flex-1"
                >
                  スキップ
                </Button>
                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    '保存して開始'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
