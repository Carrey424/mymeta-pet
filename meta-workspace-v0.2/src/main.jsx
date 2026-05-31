import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Battery,
  Brain,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Coffee,
  Dumbbell,
  Gamepad2,
  Gift,
  HeartPulse,
  Moon,
  Plus,
  ShieldAlert,
  Timer,
  TimerReset,
  RefreshCcw,
  Sparkles,
  Star,
  Target,
  Trash2,
  Wand2,
} from "lucide-react";

const STORAGE_KEY = "meta_workspace_v0_1";

const defaultState = {
  profile: {
    assistantName: "莓塔 Mêta",
    userTitle: "主人",
    mode: "赛博萌妹生活执行官",
  },
  today: {
    date: new Date().toISOString().slice(0, 10),
    sleep: "2:00 - 9:00",
    sleepQuality: 5,
    bodyBattery: 75,
    mood: "平静 / 迷茫",
    bodyNote: "肩颈背部不适，小小疲惫",
    mainLine: "工作入职 / 金融学习：准备 HR 跟进消息",
    minimumVersion: "写好 HR 跟进消息草稿，明天上午 10 点发送",
    firstAction: "打开备忘录，确认 HR 消息是否需要微调",
    restBoundary: "完成今日最低版本后解锁游戏/刷视频；刷视频每轮 30 分钟",
    exp: 0,
    hp: 75,
    mp: 65,
  },
  tasks: [
    {
      id: crypto.randomUUID(),
      title: "明天上午 10 点发 HR 跟进消息",
      domain: "工作/金融",
      importance: 5,
      urgency: 4,
      resistance: 2,
      duration: "10 分钟",
      status: "进行中",
      next: "确认消息内容，按提醒发送",
      aiHelp: true,
    },
    {
      id: crypto.randomUUID(),
      title: "跑莓塔生活执行 Agent 7 天",
      domain: "AI/Agent",
      importance: 5,
      urgency: 3,
      resistance: 2,
      duration: "每日 5-10 分钟",
      status: "进行中",
      next: "每天按 4 次提醒反馈体验",
      aiHelp: true,
    },
    {
      id: crypto.randomUUID(),
      title: "每日肩颈背部恢复训练",
      domain: "身体恢复",
      importance: 4,
      urgency: 3,
      resistance: 3,
      duration: "6-10 分钟",
      status: "未开始",
      next: "肩胛后缩、靠墙站、猫牛式",
      aiHelp: false,
    },
    {
      id: crypto.randomUUID(),
      title: "建立金融学习基础清单",
      domain: "工作/金融",
      importance: 5,
      urgency: 3,
      resistance: 3,
      duration: "25 分钟",
      status: "未开始",
      next: "列出基金、债券、股票、理财、保险基础主题",
      aiHelp: true,
    },
    {
      id: crypto.randomUUID(),
      title: "写 3 个视频标题，给自媒体保温",
      domain: "自媒体",
      importance: 3,
      urgency: 1,
      resistance: 5,
      duration: "5 分钟",
      status: "未开始",
      next: "只写标题，不拍摄",
      aiHelp: true,
    },
  ],
  projects: [
    {
      id: crypto.randomUUID(),
      name: "工作入职 / 金融学习",
      priority: 1,
      stage: "入职前准备",
      goal: "保持职业主动性，补齐金融基础，准备财富管理岗位",
      next: "发 HR 跟进消息；建立金融学习清单",
      risk: "因为不急着上班而延迟沟通，显得不够主动",
      asset: "入职材料清单、金融知识地图、客户沟通话术库",
    },
    {
      id: crypto.randomUUID(),
      name: "身体恢复",
      priority: 2,
      stage: "基础恢复",
      goal: "改善疲惫、肩颈背部不适、体态与睡眠质量",
      next: "每天 6-10 分钟肩颈背部恢复",
      risk: "久坐、熬夜、过敏导致白天低电量",
      asset: "睡眠/身体记录表、恢复动作库",
    },
    {
      id: crypto.randomUUID(),
      name: "AI 学习 / Agent",
      priority: 3,
      stage: "系统搭建",
      goal: "把 GPT 从聊天工具升级成个人生活/工作执行系统",
      next: "测试莓塔 Workspace v0.1",
      risk: "追求太复杂，开坑过大导致放弃",
      asset: "莓塔系统、任务池、Workspace 控制台",
    },
  ],
  bodyLogs: [
    {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      sleep: "2:00 - 9:00",
      sleepQuality: 5,
      battery: 75,
      allergy: "未记录",
      reflux: "未记录",
      neckBack: "肩颈背部不适",
      movement: "待完成",
      note: "轻疲惫，平静但迷茫",
    },
  ],
  weekly: {
    completed: "",
    biggestAvoidance: "",
    bodyTrend: "",
    mainProgress: "",
    nextThree: "发 HR 跟进消息；跑莓塔 7 天；每日肩颈恢复",
    deleteOrPause: "暂不强推拍视频；农资创业保温不抢主线",
  },
};

const domains = ["工作/金融", "身体恢复", "AI/Agent", "自媒体", "农资/创业", "生活杂事", "兴趣学习"];
const statuses = ["未开始", "进行中", "暂停", "完成"];

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultState;
  } catch {
    return defaultState;
  }
}

function StatCard({ icon: Icon, label, value, hint, accent = "pink" }) {
  const accentMap = {
    pink: "from-pink-100 to-rose-50 text-pink-600 ring-pink-100",
    blue: "from-sky-100 to-cyan-50 text-sky-600 ring-sky-100",
    violet: "from-violet-100 to-fuchsia-50 text-violet-600 ring-violet-100",
    mint: "from-emerald-100 to-teal-50 text-emerald-600 ring-emerald-100",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -3 }}
      className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-[0_18px_50px_rgba(236,72,153,0.13)] backdrop-blur"
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-pink-100/50 blur-2xl" />
      <div className="flex items-center gap-3">
        <div className={cx("rounded-2xl bg-gradient-to-br p-2 ring-4", accentMap[accent])}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm text-slate-500">{label}</div>
          <div className="text-xl font-bold text-slate-900">{value}</div>
        </div>
      </div>
      {hint && <div className="mt-3 text-sm leading-relaxed text-slate-500">{hint}</div>}
    </motion.div>
  );
}

function Pill({ children, tone = "pink" }) {
  const toneMap = {
    pink: "bg-pink-100 text-pink-700 ring-pink-200",
    blue: "bg-sky-100 text-sky-700 ring-sky-200",
    violet: "bg-violet-100 text-violet-700 ring-violet-200",
    mint: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
  };
  return <span className={cx("rounded-full px-3 py-1 text-xs font-medium ring-1", toneMap[tone])}>{children}</span>;
}

function Section({ title, children, right }) {
  return (
    <section className="rounded-[2rem] border border-white/80 bg-white/75 p-5 shadow-[0_18px_55px_rgba(148,163,184,0.18)] backdrop-blur">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-200 to-sky-100 text-pink-600">
            <Sparkles className="h-4 w-4" />
          </span>
          {title}
        </h2>
        {right}
      </div>
      {children}
    </section>
  );
}

function Input({ value, onChange, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-pink-100 bg-white/80 px-3 py-2 text-sm outline-none transition focus:border-pink-300 focus:ring-4 focus:ring-pink-100"
    />
  );
}

function TextArea({ value, onChange, placeholder }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="min-h-[92px] w-full rounded-2xl border border-pink-100 bg-white/80 px-3 py-2 text-sm outline-none transition focus:border-pink-300 focus:ring-4 focus:ring-pink-100"
    />
  );
}

function Button({ children, onClick, variant = "primary", icon: Icon }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold shadow-sm transition active:scale-[0.98]",
        variant === "primary" && "bg-gradient-to-r from-pink-500 to-sky-500 text-white hover:from-pink-400 hover:to-sky-400",
        variant === "ghost" && "bg-white/80 text-slate-700 ring-1 ring-pink-100 hover:bg-pink-50",
        variant === "danger" && "bg-rose-50 text-rose-600 hover:bg-rose-100"
      )}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

function MetaBubble() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[2rem] border border-pink-100 bg-gradient-to-br from-white/90 via-pink-50/90 to-sky-50/90 p-4 shadow-[0_18px_55px_rgba(236,72,153,0.16)]"
    >
      <div className="flex items-start gap-3">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-300 via-fuchsia-200 to-sky-200 text-lg shadow-inner">
          ᓚ₍^. .^₎
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
        </div>
        <div>
          <div className="mb-1 flex items-center gap-2 font-bold text-slate-900">
            莓塔在线
            <Pill tone="blue">strict 9/10</Pill>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            主人，今天不追求完美。先完成最低版本，再解锁安逸。莓塔会可爱，但不会让你糊弄过去。
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function MetaWorkspace() {
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState("today");
  const [newTask, setNewTask] = useState({
    title: "",
    domain: "工作/金融",
    importance: 3,
    urgency: 3,
    resistance: 3,
    duration: "25 分钟",
    status: "未开始",
    next: "",
    aiHelp: true,
  });
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [rescueMode, setRescueMode] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!timerActive || timerSeconds <= 0) return;
    const id = setInterval(() => {
      setTimerSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive, timerSeconds]);

  const activeTasks = useMemo(() => state.tasks.filter((t) => t.status !== "完成"), [state.tasks]);
  const completedTasks = useMemo(() => state.tasks.filter((t) => t.status === "完成"), [state.tasks]);
  const expToday = useMemo(() => {
    const done = completedTasks.length * 10;
    return state.today.exp + done;
  }, [completedTasks.length, state.today.exp]);

  function updateToday(key, value) {
    setState((s) => ({ ...s, today: { ...s.today, [key]: value } }));
  }

  function updateTodayNumber(key, value) {
    const parsed = Number(value);
    setState((s) => ({
      ...s,
      today: {
        ...s.today,
        [key]: Number.isNaN(parsed) ? 0 : parsed,
      },
    }));
  }

  function saveTodaySnapshot() {
    setState((s) => {
      const todayLog = {
        id: crypto.randomUUID(),
        date: s.today.date,
        sleep: s.today.sleep,
        sleepQuality: s.today.sleepQuality,
        battery: s.today.hp,
        allergy: "未记录",
        reflux: "未记录",
        neckBack: s.today.bodyNote,
        movement: "待完成",
        note: s.today.mood,
      };

      const existingIndex = s.bodyLogs.findIndex((log) => log.date === s.today.date);
      const nextLogs = [...s.bodyLogs];

      if (existingIndex >= 0) {
        nextLogs[existingIndex] = {
          ...nextLogs[existingIndex],
          sleep: todayLog.sleep,
          sleepQuality: todayLog.sleepQuality,
          battery: todayLog.battery,
          neckBack: todayLog.neckBack,
          note: todayLog.note,
        };
      } else {
        nextLogs.unshift(todayLog);
      }

      return { ...s, bodyLogs: nextLogs };
    });
  }

  function addTask() {
    if (!newTask.title.trim()) return;
    setState((s) => ({
      ...s,
      tasks: [{ ...newTask, id: crypto.randomUUID() }, ...s.tasks],
    }));
    setNewTask({
      title: "",
      domain: "工作/金融",
      importance: 3,
      urgency: 3,
      resistance: 3,
      duration: "25 分钟",
      status: "未开始",
      next: "",
      aiHelp: true,
    });
  }

  function updateTask(id, patch) {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }

  function deleteTask(id) {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
  }

  function formatTimer(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const rest = (seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${rest}`;
  }

  function startTimer(minutes) {
    setTimerSeconds(minutes * 60);
    setTimerActive(true);
  }

  function stopTimer() {
    setTimerActive(false);
  }

  function resetTimer() {
    setTimerActive(false);
    setTimerSeconds(25 * 60);
  }

  function triggerRescueMode() {
    setRescueMode(true);
    setTimerSeconds(5 * 60);
    setTimerActive(false);
    setState((s) => ({
      ...s,
      today: {
        ...s.today,
        firstAction: "逃避救援版：只做 1 分钟。打开相关页面/文件，写下今天主线的第一行，不要求继续。",
        restBoundary: "完成 1 分钟救援动作后，允许休息 15 分钟；休息结束后再决定是否做 5 分钟版。",
      },
    }));
  }

  function completeMinimumVersion() {
    setState((s) => ({
      ...s,
      today: {
        ...s.today,
        exp: Number(s.today.exp || 0) + 30,
      },
    }));
  }

  const nav = [
    ["today", "今日面板", Target],
    ["tasks", "任务池", CheckCircle2],
    ["projects", "项目库", Briefcase],
    ["body", "身体记录", HeartPulse],
    ["weekly", "周复盘", CalendarCheck],
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#ffe4f2,_transparent_34%),radial-gradient(circle_at_top_right,_#dff7ff,_transparent_34%),linear-gradient(135deg,_#fff7fb_0%,_#f8fbff_48%,_#f5efff_100%)] p-4 text-slate-900 md:p-8">
      <div className="pointer-events-none fixed left-8 top-8 h-32 w-32 rounded-full bg-pink-200/40 blur-3xl" />
      <div className="pointer-events-none fixed bottom-12 right-12 h-40 w-40 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col gap-4 overflow-hidden rounded-[2.2rem] border border-white/80 bg-white/75 p-5 shadow-[0_22px_70px_rgba(236,72,153,0.16)] backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="rounded-2xl bg-gradient-to-r from-pink-200 to-sky-100 p-2 text-pink-600">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-pink-50 px-3 py-1 text-sm font-semibold text-pink-600 ring-1 ring-pink-100">{state.profile.mode}</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
              {state.profile.assistantName} Workspace v0.3
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              主人，这里是你的莓塔控制台：先完成最低版本，再解锁安逸奖励。ฅ՞•ﻌ•՞ฅ
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {nav.map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={cx(
                  "inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold transition",
                  tab === key ? "bg-gradient-to-r from-pink-500 to-sky-500 text-white shadow-md" : "bg-white/80 text-slate-600 ring-1 ring-pink-100 hover:bg-pink-50"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </header>

        {tab === "today" && (
          <div className="grid gap-5">
            <MetaBubble />
            <div className="grid gap-4 md:grid-cols-4">
              <StatCard icon={Battery} label="HP 身体值" value={`${state.today.hp}/100`} hint={state.today.bodyNote} accent="pink" />
              <StatCard icon={Brain} label="MP 精力值" value={`${state.today.mp}/100`} hint={state.today.mood} accent="blue" />
              <StatCard icon={Star} label="今日 EXP" value={expToday} hint="完成任务会自动增加演示 EXP" accent="violet" />
              <StatCard icon={Moon} label="睡眠" value={state.today.sleep} hint={`质量 ${state.today.sleepQuality}/10`} accent="mint" />
            </div>

            <Section
              title="今日状态录入"
              right={<Button variant="ghost" icon={CalendarCheck} onClick={saveTodaySnapshot}>保存到身体记录</Button>}
            >
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">日期</label>
                  <Input type="date" value={state.today.date} onChange={(v) => updateToday("date", v)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">睡眠时间</label>
                  <Input value={state.today.sleep} onChange={(v) => updateToday("sleep", v)} placeholder="例如：2:00 - 9:00" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">睡眠质量 1-10</label>
                  <Input type="number" value={state.today.sleepQuality} onChange={(v) => updateTodayNumber("sleepQuality", v)} placeholder="5" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">HP 身体值 0-100</label>
                  <Input type="number" value={state.today.hp} onChange={(v) => updateTodayNumber("hp", v)} placeholder="75" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">MP 精力值 0-100</label>
                  <Input type="number" value={state.today.mp} onChange={(v) => updateTodayNumber("mp", v)} placeholder="65" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">今日 EXP 基础值</label>
                  <Input type="number" value={state.today.exp} onChange={(v) => updateTodayNumber("exp", v)} placeholder="0" />
                </div>
                <div className="space-y-2 md:col-span-1">
                  <label className="text-sm font-semibold">情绪关键词</label>
                  <Input value={state.today.mood} onChange={(v) => updateToday("mood", v)} placeholder="平静 / 迷茫" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">身体不适 / 备注</label>
                  <Input value={state.today.bodyNote} onChange={(v) => updateToday("bodyNote", v)} placeholder="肩颈背部不适，小小疲惫" />
                </div>
              </div>
              <div className="mt-4 rounded-[1.75rem] bg-gradient-to-br from-pink-50 via-white to-sky-50 p-4 text-sm text-slate-600 ring-1 ring-pink-100">
                主人每天先填这里，顶部 HP / MP / 睡眠卡片会同步更新。点“保存到身体记录”后，会在身体记录页生成或更新当天记录。
              </div>
            </Section>

            <Section
              title="执行启动台"
              right={<Pill tone={rescueMode ? "violet" : "blue"}>{rescueMode ? "逃避救援中" : "正常推进"}</Pill>}
            >
              <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr_1fr]">
                <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-900 via-slate-800 to-pink-950 p-5 text-white shadow-lg">
                  <div className="mb-2 flex items-center gap-2 text-sm text-pink-100">
                    <Timer className="h-4 w-4" />
                    25 分钟启动计时器
                  </div>
                  <div className="text-5xl font-black tracking-tight">{formatTimer(timerSeconds)}</div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button onClick={() => startTimer(25)}>开始 25 分钟</Button>
                    <Button variant="ghost" onClick={() => startTimer(5)}>5 分钟救援</Button>
                    <Button variant="ghost" icon={TimerReset} onClick={resetTimer}>重置</Button>
                    {timerActive && <Button variant="danger" onClick={stopTimer}>暂停</Button>}
                  </div>
                  <p className="mt-4 text-sm text-pink-100/80">主人不需要燃起来，只需要先进入执行状态。</p>
                </div>

                <div className="rounded-[1.75rem] bg-gradient-to-br from-white via-pink-50 to-sky-50 p-5 ring-1 ring-pink-100">
                  <div className="mb-2 flex items-center gap-2 font-bold text-pink-600">
                    <ShieldAlert className="h-5 w-5" />
                    逃避救援按钮
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">刷抖音、睡觉、打游戏上头时，点这里。莓塔会把任务降级成 1 分钟，不审判，先抢回控制权。</p>
                  <div className="mt-4">
                    <Button variant="primary" onClick={triggerRescueMode}>我在逃避，救我一下</Button>
                  </div>
                </div>

                <div className="rounded-[1.75rem] bg-gradient-to-br from-white via-violet-50 to-pink-50 p-5 ring-1 ring-violet-100">
                  <div className="mb-2 flex items-center gap-2 font-bold text-violet-600">
                    <Gift className="h-5 w-5" />
                    今日奖励解锁
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">完成最低版本后，今日 EXP +30，并解锁一轮合法安逸。</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="ghost" onClick={completeMinimumVersion}>完成最低版本 +30 EXP</Button>
                  </div>
                  <div className="mt-3 text-xs text-slate-400">奖励建议：游戏一局 / 刷视频 30 分钟 / 咖啡休息 / 出门走走。</div>
                </div>
              </div>
            </Section>

            <Section
              title="今日面板"
              right={<Button variant="ghost" icon={RefreshCcw} onClick={resetDemo}>重置演示</Button>}
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <label className="text-sm font-semibold">今日主线</label>
                  <Input value={state.today.mainLine} onChange={(v) => updateToday("mainLine", v)} />
                  <label className="text-sm font-semibold">最低完成版本</label>
                  <TextArea value={state.today.minimumVersion} onChange={(v) => updateToday("minimumVersion", v)} />
                  <label className="text-sm font-semibold">25 分钟启动动作</label>
                  <TextArea value={state.today.firstAction} onChange={(v) => updateToday("firstAction", v)} />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-semibold">身体备注</label>
                  <TextArea value={state.today.bodyNote} onChange={(v) => updateToday("bodyNote", v)} />
                  <label className="text-sm font-semibold">合法休息边界</label>
                  <TextArea value={state.today.restBoundary} onChange={(v) => updateToday("restBoundary", v)} />
                  <div className="rounded-[1.75rem] bg-gradient-to-br from-pink-50 via-white to-sky-50 p-4 text-sm text-slate-600 ring-1 ring-pink-100">
                    <div className="mb-2 flex items-center gap-2 font-bold text-pink-600">
                      <Wand2 className="h-4 w-4" />
                      莓塔提醒
                    </div>
                    今天不要开太多坑。只要完成最低版本，就算给主人留下推进证据。完成后安逸奖励解锁♡
                  </div>
                </div>
              </div>
            </Section>

            <Section title="今日推荐任务卡">
              <div className="grid gap-3 md:grid-cols-3">
                {activeTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="rounded-[1.75rem] border border-white/80 bg-gradient-to-br from-white via-pink-50/50 to-sky-50/60 p-4 shadow-sm ring-1 ring-pink-100/60">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <Pill tone="pink">{task.domain}</Pill>
                      <span className="text-xs text-slate-400">{task.duration}</span>
                    </div>
                    <h3 className="font-bold">{task.title}</h3>
                    <p className="mt-2 text-sm text-slate-500">下一步：{task.next}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-slate-400">阻力 {task.resistance}/5</span>
                      <Button variant="ghost" onClick={() => updateTask(task.id, { status: "完成" })}>完成 +10 EXP</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}

        {tab === "tasks" && (
          <div className="grid gap-5">
            <Section title="新增任务" right={<Button icon={Plus} onClick={addTask}>添加</Button>}>
              <div className="grid gap-3 md:grid-cols-4">
                <div className="md:col-span-2">
                  <Input value={newTask.title} onChange={(v) => setNewTask((t) => ({ ...t, title: v }))} placeholder="任务名称" />
                </div>
                <select
                  value={newTask.domain}
                  onChange={(e) => setNewTask((t) => ({ ...t, domain: e.target.value }))}
                  className="rounded-2xl border border-pink-100 bg-white/80 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-pink-100"
                >
                  {domains.map((d) => <option key={d}>{d}</option>)}
                </select>
                <Input value={newTask.duration} onChange={(v) => setNewTask((t) => ({ ...t, duration: v }))} placeholder="默认时长" />
                <Input value={newTask.next} onChange={(v) => setNewTask((t) => ({ ...t, next: v }))} placeholder="下一步动作" />
                <Input type="number" value={newTask.importance} onChange={(v) => setNewTask((t) => ({ ...t, importance: Number(v) }))} placeholder="重要性 1-5" />
                <Input type="number" value={newTask.urgency} onChange={(v) => setNewTask((t) => ({ ...t, urgency: Number(v) }))} placeholder="紧急性 1-5" />
                <Input type="number" value={newTask.resistance} onChange={(v) => setNewTask((t) => ({ ...t, resistance: Number(v) }))} placeholder="心理阻力 1-5" />
              </div>
            </Section>

            <Section title="任务池">
              <div className="overflow-hidden rounded-[1.75rem] border border-pink-100 bg-white/70">
                <div className="grid grid-cols-12 bg-gradient-to-r from-pink-100 to-sky-100 px-3 py-2 text-xs font-bold text-slate-600">
                  <div className="col-span-4">任务</div>
                  <div className="col-span-2">领域</div>
                  <div className="col-span-1">重要</div>
                  <div className="col-span-1">紧急</div>
                  <div className="col-span-1">阻力</div>
                  <div className="col-span-2">状态</div>
                  <div className="col-span-1 text-right">操作</div>
                </div>
                {state.tasks.map((task) => (
                  <div key={task.id} className="grid grid-cols-12 items-center gap-2 border-t border-pink-50 px-3 py-3 text-sm">
                    <div className="col-span-4">
                      <div className="font-semibold">{task.title}</div>
                      <div className="text-xs text-slate-400">下一步：{task.next}</div>
                    </div>
                    <div className="col-span-2"><Pill tone="pink">{task.domain}</Pill></div>
                    <div className="col-span-1">{task.importance}</div>
                    <div className="col-span-1">{task.urgency}</div>
                    <div className="col-span-1">{task.resistance}</div>
                    <div className="col-span-2">
                      <select
                        value={task.status}
                        onChange={(e) => updateTask(task.id, { status: e.target.value })}
                        className="w-full rounded-xl border border-pink-100 bg-white px-2 py-1 text-xs outline-none"
                      >
                        {statuses.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="col-span-1 text-right">
                      <button onClick={() => deleteTask(task.id)} className="rounded-xl p-2 text-slate-400 hover:bg-pink-50 hover:text-pink-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}

        {tab === "projects" && (
          <div className="grid gap-4 md:grid-cols-3">
            {state.projects.map((p) => (
              <Section key={p.id} title={p.name} right={<Pill tone="blue">优先级 {p.priority}</Pill>}>
                <div className="space-y-3 text-sm">
                  <div><span className="font-bold text-pink-600">阶段：</span>{p.stage}</div>
                  <div><span className="font-bold text-pink-600">目标：</span>{p.goal}</div>
                  <div><span className="font-bold text-pink-600">下一步：</span>{p.next}</div>
                  <div><span className="font-bold text-pink-600">风险：</span>{p.risk}</div>
                  <div><span className="font-bold text-pink-600">资产：</span>{p.asset}</div>
                </div>
              </Section>
            ))}
          </div>
        )}

        {tab === "body" && (
          <div className="grid gap-5">
            <Section title="身体/睡眠记录">
              <div className="grid gap-3">
                {state.bodyLogs.map((log) => (
                  <div key={log.id} className="rounded-[1.75rem] border border-pink-100 bg-white/75 p-4 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="font-bold">{log.date}</div>
                      <div className="flex gap-2">
                        <Pill tone="mint">电量 {log.battery}</Pill>
                        <Pill tone="blue">睡眠质量 {log.sleepQuality}</Pill>
                      </div>
                    </div>
                    <div className="grid gap-2 text-sm text-slate-600 md:grid-cols-3">
                      <div>睡眠：{log.sleep}</div>
                      <div>肩颈背：{log.neckBack}</div>
                      <div>运动：{log.movement}</div>
                      <div>过敏：{log.allergy}</div>
                      <div>反酸：{log.reflux}</div>
                      <div>备注：{log.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
            <Section title="今日恢复动作">
              <div className="grid gap-3 md:grid-cols-4">
                {[
                  [Dumbbell, "肩胛后缩", "15 次"],
                  [Activity, "靠墙站", "2 分钟"],
                  [HeartPulse, "猫牛式", "10 次"],
                  [Coffee, "喝水走动", "2 分钟"],
                ].map(([Icon, name, desc]) => (
                  <div key={name} className="rounded-[1.75rem] bg-gradient-to-br from-pink-50 to-sky-50 p-4 ring-1 ring-pink-100">
                    <Icon className="mb-3 h-5 w-5 text-pink-600" />
                    <div className="font-bold">{name}</div>
                    <div className="text-sm text-slate-500">{desc}</div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}

        {tab === "weekly" && (
          <Section title="每周复盘">
            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["completed", "本周完成"],
                ["biggestAvoidance", "本周最大逃避"],
                ["bodyTrend", "本周身体趋势"],
                ["mainProgress", "主线推进"],
                ["nextThree", "下周只选 3 件事"],
                ["deleteOrPause", "需要删除/暂停的任务"],
              ].map(([key, label]) => (
                <div key={key} className="space-y-2">
                  <label className="text-sm font-semibold">{label}</label>
                  <TextArea
                    value={state.weekly[key]}
                    onChange={(v) => setState((s) => ({ ...s, weekly: { ...s.weekly, [key]: v } }))}
                    placeholder={label}
                  />
                </div>
              ))}
            </div>
          </Section>
        )}

        <footer className="mt-6 flex flex-col items-start justify-between gap-3 rounded-[2rem] border border-white/80 bg-white/75 p-4 text-sm text-slate-500 shadow-[0_18px_55px_rgba(236,72,153,0.12)] backdrop-blur md:flex-row md:items-center">
          <div>莓塔规则：先完成最低版本，再解锁安逸。主人今天不追求完美，只追求不断线。</div>
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-4 w-4 text-pink-600" />
            奖励建议：完成主线后，游戏/刷视频解锁一轮。
            <ChevronRight className="h-4 w-4" />
          </div>
        </footer>
      </div>
    </div>
  );
}
