"use client"

import { useEffect, useRef, useState } from "react"
import {
  RiCheckLine,
  RiCloseLine,
  RiMicLine,
  RiPauseFill,
  RiPlayFill,
  RiSearchLine,
  RiStopFill,
  RiUserVoiceLine,
  RiVolumeUpLine,
} from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type SwitchProfile = "Linear" | "Tactile" | "Clicky"
type ApprovalStatus = "Chờ duyệt" | "Đã duyệt" | "Từ chối"

type SoundTestItem = {
  id: string
  keyboard: string
  buildSpec: string
  switchType: SwitchProfile
  contributor: string
  isCommunity: boolean
  mic: string
  duration: string
  listens: number
  status: ApprovalStatus
  audioUrl?: string
}

const INITIAL_SOUND_TESTS: SoundTestItem[] = [
  {
    id: "SND-208",
    keyboard: "Zoom75 Anodized Black",
    buildSpec: "Gateron Oil King • PC Plate • GMK WOB • Tape Mod",
    switchType: "Linear",
    contributor: "@khoi_mechkey",
    isCommunity: true,
    mic: "Shure MV7",
    duration: "0:28",
    listens: 0,
    status: "Chờ duyệt",
  },
  {
    id: "SND-207",
    keyboard: "MonsGeek M1W V3",
    buildSpec: "Boba U4T 62g • FR4 Plate • PBT Cherry",
    switchType: "Tactile",
    contributor: "@linh_typing",
    isCommunity: true,
    mic: "Blue Yeti",
    duration: "0:22",
    listens: 0,
    status: "Chờ duyệt",
  },
  {
    id: "SND-206",
    keyboard: "Keychron Q1 Pro Silver",
    buildSpec: "Kailh Box Jade • Alu Plate • KSA Keycap",
    switchType: "Clicky",
    contributor: "@nam_clicky",
    isCommunity: true,
    mic: "iPhone 15 Pro Mic",
    duration: "0:19",
    listens: 0,
    status: "Chờ duyệt",
  },
  {
    id: "SND-205",
    keyboard: "Neo65 Cu / Brass Bottom",
    buildSpec: "HMX Xinhai • Alu Plate • GMK Olivia R3",
    switchType: "Linear",
    contributor: "Kcapz Studio",
    isCommunity: false,
    mic: "Rode NT1",
    duration: "0:34",
    listens: 4820,
    status: "Đã duyệt",
  },
  {
    id: "SND-204",
    keyboard: "Mode Envoy Polycarbonate",
    buildSpec: "Gazzew Boba U4T • POM Plate • Osume Tsukimi",
    switchType: "Tactile",
    contributor: "@tuan_custom",
    isCommunity: true,
    mic: "Audio-Technica AT2020",
    duration: "0:25",
    listens: 3190,
    status: "Đã duyệt",
  },
  {
    id: "SND-203",
    keyboard: "Kit 60% Nhựa ABS (Ồn nền cao)",
    buildSpec: "Outemu Blue • Steel Plate • Stock Stab",
    switchType: "Clicky",
    contributor: "@user_991",
    isCommunity: true,
    mic: "Laptop Mic",
    duration: "0:14",
    listens: 12,
    status: "Từ chối",
  },
]

const SWITCH_FILTER_ITEMS = [
  { label: "Tất cả switch", value: "all" },
  { label: "Linear", value: "Linear" },
  { label: "Tactile", value: "Tactile" },
  { label: "Clicky", value: "Clicky" },
]

const NEW_SWITCH_ITEMS = [
  { label: "Linear", value: "Linear" },
  { label: "Tactile", value: "Tactile" },
  { label: "Clicky", value: "Clicky" },
]

function playSynthesizedTyping(
  profile: SwitchProfile,
  onEnded: () => void
): () => void {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext
  const ctx = new AudioCtx()
  let stopped = false

  const timings = [0, 0.14, 0.27, 0.42, 0.55, 0.72, 0.88, 1.03, 1.18, 1.36]

  timings.forEach((offset, idx) => {
    const start = ctx.currentTime + offset
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    const isSpacebar = idx === timings.length - 1
    if (profile === "Linear") {
      osc.type = "triangle"
      osc.frequency.setValueAtTime(isSpacebar ? 155 : 230 + (idx % 3) * 20, start)
      osc.frequency.exponentialRampToValueAtTime(65, start + 0.045)
    } else if (profile === "Tactile") {
      osc.type = "sine"
      osc.frequency.setValueAtTime(isSpacebar ? 190 : 340 + (idx % 3) * 30, start)
      osc.frequency.exponentialRampToValueAtTime(95, start + 0.05)
    } else {
      osc.type = "square"
      osc.frequency.setValueAtTime(isSpacebar ? 420 : 980 + (idx % 3) * 90, start)
      osc.frequency.exponentialRampToValueAtTime(180, start + 0.035)
    }

    gain.gain.setValueAtTime(profile === "Clicky" ? 0.16 : 0.24, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.055)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.06)
  })

  const timer = window.setTimeout(() => {
    if (!stopped) {
      ctx.close().catch(() => {})
      onEnded()
    }
  }, 1550)

  return () => {
    stopped = true
    window.clearTimeout(timer)
    ctx.close().catch(() => {})
  }
}

export function SoundTestsView() {
  const [items, setItems] = useState<SoundTestItem[]>(INITIAL_SOUND_TESTS)
  const [activeTab, setActiveTab] = useState<string>("Tất cả")
  const [switchFilter, setSwitchFilter] = useState<string>("all")
  const [query, setQuery] = useState("")
  const [playingId, setPlayingId] = useState<string | null>(null)

  const [showRecorder, setShowRecorder] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
  const [recordError, setRecordError] = useState<string | null>(null)
  const [newKeyboard, setNewKeyboard] = useState("")
  const [newSpec, setNewSpec] = useState("")
  const [newSwitch, setNewSwitch] = useState<SwitchProfile>("Linear")
  const [newMic, setNewMic] = useState("Micro mặc định")

  const stopAudioRef = useRef<(() => void) | null>(null)
  const audioElRef = useRef<HTMLAudioElement | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  useEffect(() => {
    return () => {
      stopAudioRef.current?.()
      audioElRef.current?.pause()
    }
  }, [])

  const pendingCount = items.filter((i) => i.status === "Chờ duyệt").length
  const approvedCommunityCount = items.filter(
    (i) => i.status === "Đã duyệt" && i.isCommunity
  ).length
  const totalListens = items.reduce((acc, cur) => acc + cur.listens, 0)

  const handlePlayToggle = (item: SoundTestItem) => {
    if (playingId === item.id) {
      stopAudioRef.current?.()
      audioElRef.current?.pause()
      setPlayingId(null)
      return
    }

    stopAudioRef.current?.()
    audioElRef.current?.pause()
    setPlayingId(item.id)

    if (item.audioUrl) {
      const audio = new Audio(item.audioUrl)
      audioElRef.current = audio
      audio.onended = () => setPlayingId(null)
      audio.play().catch(() => setPlayingId(null))
      return
    }

    stopAudioRef.current = playSynthesizedTyping(item.switchType, () => {
      setPlayingId(null)
    })
  }

  const handleUpdateStatus = (id: string, status: ApprovalStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    )
  }

  const handleStartRecording = async () => {
    setRecordError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" })
        const url = URL.createObjectURL(blob)
        setRecordedUrl(url)
        stream.getTracks().forEach((t) => t.stop())
      }
      mediaRecorderRef.current = recorder
      recorder.start()
      setIsRecording(true)
    } catch {
      setRecordError(
        "Không truy cập được micro trên trình duyệt. Bạn vẫn có thể lưu bản thu mẫu để test quy trình duyệt."
      )
    }
  }

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }

  const handleSubmitRecording = () => {
    if (!newKeyboard.trim()) return
    const nextItem: SoundTestItem = {
      id: `SND-${209 + items.length}`,
      keyboard: newKeyboard.trim(),
      buildSpec: newSpec.trim() || "Custom Build • Stock Plate",
      switchType: newSwitch,
      contributor: "@community_member",
      isCommunity: true,
      mic: newMic.trim() || "Browser Mic",
      duration: "0:15",
      listens: 0,
      status: "Chờ duyệt",
      audioUrl: recordedUrl ?? undefined,
    }
    setItems((prev) => [nextItem, ...prev])
    setNewKeyboard("")
    setNewSpec("")
    setRecordedUrl(null)
    setShowRecorder(false)
    setActiveTab("Chờ duyệt")
  }

  const filteredItems = items.filter((item) => {
    const matchesTab = activeTab === "Tất cả" || item.status === activeTab
    const matchesSwitch =
      switchFilter === "all" || item.switchType === switchFilter
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.keyboard.toLowerCase().includes(q) ||
      item.buildSpec.toLowerCase().includes(q) ||
      item.contributor.toLowerCase().includes(q)
    return matchesTab && matchesSwitch && matchesQuery
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Âm gõ & Duyệt thu âm cộng đồng
          </h1>
          <p className="text-sm text-muted-foreground">
            Nghe thử sound test bàn phím cơ, quản lý bản thu âm do người dùng
            gửi lên và phê duyệt hiển thị ra cộng đồng.
          </p>
        </div>
        <Button onClick={() => setShowRecorder((prev) => !prev)}>
          <RiMicLine data-icon="inline-start" />
          {showRecorder ? "Đóng khung thu âm" : "Thu âm / Gửi sound test"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Tổng bản thu âm gõ
            </CardDescription>
            <RiVolumeUpLine className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{items.length}</div>
            <p className="text-xs text-muted-foreground">
              Bao gồm Studio & Cộng đồng
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Chờ Admin duyệt
            </CardDescription>
            <RiMicLine className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">
              Bản thu người dùng mới gửi lên
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Đóng góp cộng đồng
            </CardDescription>
            <RiUserVoiceLine className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedCommunityCount}</div>
            <p className="text-xs text-muted-foreground">
              Đã duyệt công khai cho mọi người nghe
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Tổng lượt nghe test
            </CardDescription>
            <RiPlayFill className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalListens.toLocaleString("vi-VN")}
            </div>
            <p className="text-xs text-muted-foreground">
              Tương tác trên trang Sound Test
            </p>
          </CardContent>
        </Card>
      </div>

      {showRecorder ? (
        <Card>
          <CardHeader>
            <CardTitle>Thu âm bàn phím gửi cộng đồng</CardTitle>
            <CardDescription>
              Mô phỏng luồng người dùng thu âm trực tiếp trên web để gửi vào
              hàng chờ duyệt của Admin.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                value={newKeyboard}
                onChange={(e) => setNewKeyboard(e.target.value)}
                placeholder="Tên bàn phím (VD: Neo65 Custom Black)"
              />
              <Input
                value={newSpec}
                onChange={(e) => setNewSpec(e.target.value)}
                placeholder="Switch, Plate, Keycap (VD: HMX Xinhai • Alu Plate)"
              />
              <Select
                items={NEW_SWITCH_ITEMS}
                value={newSwitch}
                onValueChange={(val) => {
                  if (val) setNewSwitch(val as SwitchProfile)
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {NEW_SWITCH_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Input
                value={newMic}
                onChange={(e) => setNewMic(e.target.value)}
                placeholder="Thiết bị thu (VD: Shure MV7, iPhone Mic)"
              />
            </div>

            {recordError ? (
              <p className="text-xs text-destructive">{recordError}</p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              {!isRecording ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleStartRecording}
                >
                  <RiMicLine data-icon="inline-start" />
                  Bắt đầu thu âm
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleStopRecording}
                >
                  <RiStopFill data-icon="inline-start" />
                  Dừng thu âm
                </Button>
              )}

              {recordedUrl ? (
                <audio controls src={recordedUrl} className="h-9" />
              ) : null}

              <Button
                type="button"
                onClick={handleSubmitRecording}
                disabled={!newKeyboard.trim()}
                className="ml-auto"
              >
                Gửi vào hàng chờ duyệt
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Hàng chờ duyệt & Thư viện âm gõ</CardTitle>
            <CardDescription>
              Nhấn nút phát để nghe thử âm thanh trước khi duyệt hoặc từ chối.
            </CardDescription>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              items={SWITCH_FILTER_ITEMS}
              value={switchFilter}
              onValueChange={(val) => {
                if (val) setSwitchFilter(val)
              }}
            >
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {SWITCH_FILTER_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <div className="relative w-full sm:w-64">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm bàn phím, switch, @user..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="Tất cả">Tất cả</TabsTrigger>
              <TabsTrigger value="Chờ duyệt">
                Chờ duyệt
                {pendingCount > 0 ? (
                  <Badge variant="secondary" className="px-1.5 py-0 text-[11px]">
                    {pendingCount}
                  </Badge>
                ) : null}
              </TabsTrigger>
              <TabsTrigger value="Đã duyệt">Đã duyệt</TabsTrigger>
              <TabsTrigger value="Từ chối">Từ chối</TabsTrigger>
            </TabsList>
          </Tabs>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nghe thử</TableHead>
                <TableHead>Cấu hình bàn phím</TableHead>
                <TableHead className="hidden md:table-cell">
                  Người gửi & Mic
                </TableHead>
                <TableHead>Switch</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác duyệt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Không có bản thu âm gõ nào phù hợp.
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => {
                  const isPlaying = playingId === item.id
                  const statusVariant =
                    item.status === "Đã duyệt"
                      ? "default"
                      : item.status === "Chờ duyệt"
                        ? "secondary"
                        : "destructive"

                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon-sm"
                            variant={isPlaying ? "default" : "outline"}
                            onClick={() => handlePlayToggle(item)}
                            aria-label={`Nghe thử ${item.keyboard}`}
                          >
                            {isPlaying ? <RiPauseFill /> : <RiPlayFill />}
                          </Button>
                          <span className="font-mono text-xs text-muted-foreground">
                            {item.duration}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{item.keyboard}</span>
                          <span className="text-xs text-muted-foreground">
                            {item.buildSpec}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex flex-col text-sm">
                          <span>{item.contributor}</span>
                          <span className="text-xs text-muted-foreground">
                            {item.mic}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{item.switchType}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant}>{item.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1.5">
                          {item.status !== "Đã duyệt" ? (
                            <Button
                              size="xs"
                              onClick={() =>
                                handleUpdateStatus(item.id, "Đã duyệt")
                              }
                            >
                              <RiCheckLine data-icon="inline-start" />
                              Duyệt
                            </Button>
                          ) : null}
                          {item.status !== "Từ chối" ? (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() =>
                                handleUpdateStatus(item.id, "Từ chối")
                              }
                            >
                              <RiCloseLine data-icon="inline-start" />
                              Từ chối
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
