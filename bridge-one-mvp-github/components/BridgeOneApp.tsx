"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  ArrowLeft,
  Baby,
  Bell,
  BookOpenText,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Home,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  PencilLine,
  Search,
  Send,
  Sparkles
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  dailyExampleInput,
  healthExampleInput,
  initialDailyNotes,
  initialMessages,
  initialNotices,
  initialRecords,
  noticeExampleInput,
  parentExampleInput,
  teacherExampleInput
} from "@/lib/mockData";
import { mockAiService } from "@/lib/mockAiService";
import type {
  AiAskResult,
  CommunicationRecord,
  DailyNote,
  MessageItem,
  Notice,
  RecordKind,
  Role,
  SituationType,
  TabItem,
  TabKey
} from "@/lib/types";

const tabs: TabItem[] = [
  { key: "home", label: "홈", icon: Home },
  { key: "messages", label: "메시지", icon: MessagesSquare },
  { key: "dailyNote", label: "알림장", icon: ClipboardList },
  { key: "notices", label: "공지", icon: Megaphone },
  { key: "records", label: "기록", icon: Archive }
];

const categoryStyle: Record<SituationType, string> = {
  daily: "bg-sky-50 text-sky-700 border-sky-100",
  request: "bg-violet-50 text-violet-700 border-violet-100",
  concern: "bg-amber-50 text-amber-700 border-amber-100",
  health: "bg-emerald-50 text-emerald-700 border-emerald-100"
};

const statusStyle = {
  completed: "bg-softGreen text-emerald-700",
  needsReply: "bg-violet-50 text-violet-700",
  unread: "bg-blue-50 text-blue-700"
};

const statusLabel = {
  completed: "전달 정리 완료",
  needsReply: "답변 필요",
  unread: "읽지 않음"
};

const roleMeta = {
  teacher: {
    label: "교사",
    name: "해님반 김선생님",
    childName: "이서",
    recipientName: "이서 보호자",
    inputTitle: "보호자에게 전달 작성",
    inputGuide: "문장이 아니어도 괜찮아요. 오늘 있었던 일을 키워드로 적어주세요.",
    aiGuide: "AI가 보호자가 이해하기 쉬운 전달문으로 정리합니다."
  },
  parent: {
    label: "학부모",
    name: "이서 보호자",
    childName: "이서",
    recipientName: "해님반 김선생님",
    inputTitle: "선생님께 문의하기",
    inputGuide: "문장이 아니어도 괜찮아요. 걱정되는 내용을 편하게 적어주세요.",
    aiGuide: "AI가 선생님이 확인하기 쉬운 문의문으로 정리합니다."
  }
};

function nowLabel() {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function BridgeOneApp() {
  const [role, setRole] = useState<Role>("teacher");
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [records, setRecords] = useState<CommunicationRecord[]>(initialRecords);
  const [dailyNotes, setDailyNotes] = useState<DailyNote[]>(initialDailyNotes);
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [composerKind, setComposerKind] = useState<RecordKind | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const filteredMessages = useMemo(() => {
    if (role === "teacher") {
      return messages;
    }

    return messages.filter((message) => message.childName === "이서");
  }, [messages, role]);

  const selectedMessage = messages.find((message) => message.id === selectedMessageId);
  const selectedRecord = records.find((record) => record.id === selectedRecordId);

  const completeMessageFlow = (record: CommunicationRecord, message: MessageItem) => {
    setRecords((items) => [record, ...items]);
    setMessages((items) => [message, ...items]);
  };

  const addDailyNote = (note: DailyNote, record: CommunicationRecord) => {
    setDailyNotes((items) => [note, ...items]);
    setRecords((items) => [record, ...items]);
  };

  const addNotice = (notice: Notice, record: CommunicationRecord) => {
    setNotices((items) => [notice, ...items]);
    setRecords((items) => [record, ...items]);
  };

  if (composerKind === "message") {
    return (
      <MessageComposer
        role={role}
        onClose={() => setComposerKind(null)}
        onCompleted={(record, message) => {
          completeMessageFlow(record, message);
        }}
        onOpenRecord={(recordId) => {
          setComposerKind(null);
          setSelectedRecordId(recordId);
          setActiveTab("records");
        }}
      />
    );
  }

  return (
    <main className="phone-shell">
      <AppHeader role={role} onRoleChange={setRole} />

      <div className="space-y-5 px-5 pb-28 pt-4">
        {activeTab === "home" && (
          <HomeScreen
            role={role}
            messages={filteredMessages}
            dailyNotes={dailyNotes}
            notices={notices}
            onCompose={() => setComposerKind("message")}
            onTabChange={setActiveTab}
            onSelectMessage={setSelectedMessageId}
          />
        )}

        {activeTab === "messages" && !selectedMessage && (
          <MessageList
            role={role}
            messages={filteredMessages}
            onSelectMessage={(messageId) => setSelectedMessageId(messageId)}
            onCompose={() => setComposerKind("message")}
          />
        )}

        {activeTab === "messages" && selectedMessage && (
          <MessageDetail message={selectedMessage} onBack={() => setSelectedMessageId(null)} />
        )}

        {activeTab === "dailyNote" && (
          <DailyNotePanel role={role} notes={dailyNotes} onAddDailyNote={addDailyNote} />
        )}

        {activeTab === "notices" && (
          <NoticePanel role={role} notices={notices} onAddNotice={addNotice} />
        )}

        {activeTab === "records" && !selectedRecord && (
          <RecordList
            records={records}
            onSelectRecord={(recordId) => setSelectedRecordId(recordId)}
          />
        )}

        {activeTab === "records" && selectedRecord && (
          <RecordDetail record={selectedRecord} onBack={() => setSelectedRecordId(null)} />
        )}
      </div>

      <BottomTabs
        activeTab={activeTab}
        onTabChange={(tab) => {
          setSelectedMessageId(null);
          setSelectedRecordId(null);
          setActiveTab(tab);
        }}
      />
    </main>
  );
}

function AppHeader({
  role,
  onRoleChange
}: {
  role: Role;
  onRoleChange: (role: Role) => void;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#E3E9F4] bg-white/95 px-5 py-4 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-black text-[#0E2F7D]">Bridge One</h1>
          <p className="mt-1 text-xs font-bold text-slate-500">
            {role === "teacher" ? "교사용 홈 화면" : "학부모용 홈 화면"}
          </p>
        </div>
        <button
          type="button"
          aria-label="알림"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-[#0E2F7D]"
        >
          <Bell size={18} />
        </button>
      </div>
      <div className="mt-4 flex rounded-2xl bg-slate-100 p-1">
          {(["teacher", "parent"] as Role[]).map((nextRole) => (
            <button
              key={nextRole}
              type="button"
              onClick={() => onRoleChange(nextRole)}
              className={cx(
                "min-h-9 flex-1 rounded-xl px-3 text-xs font-extrabold transition",
                role === nextRole ? "bg-white text-blue shadow-sm" : "text-slate-500"
              )}
            >
              {roleMeta[nextRole].label}
            </button>
          ))}
      </div>
    </header>
  );
}

function BottomTabs({
  activeTab,
  onTabChange
}: {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[430px] border-t border-line bg-white/95 px-3 pb-3 pt-2 backdrop-blur">
      <div className="grid grid-cols-5 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={cx(
                "flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition",
                selected ? "bg-blue/10 text-blue" : "text-slate-400"
              )}
            >
              <Icon size={20} strokeWidth={selected ? 2.8 : 2.2} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function HomeScreen({
  role,
  messages,
  dailyNotes,
  notices,
  onCompose,
  onTabChange,
  onSelectMessage
}: {
  role: Role;
  messages: MessageItem[];
  dailyNotes: DailyNote[];
  notices: Notice[];
  onCompose: () => void;
  onTabChange: (tab: TabKey) => void;
  onSelectMessage: (id: string) => void;
}) {
  const currentMeta = roleMeta[role];

  if (role === "parent") {
    return (
      <>
        <section className="space-y-2">
          <p className="text-base font-black">{currentMeta.name}님,</p>
          <p className="text-sm font-semibold text-slate-500">오늘 아이의 소식을 확인해보세요.</p>
        </section>

        <section className="card">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFE9D6] text-[#7A3E1D]">
              <Baby size={34} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-black">{currentMeta.childName}</p>
              <p className="text-sm font-bold text-slate-500">해님반</p>
              <div className="mt-2 inline-flex items-center gap-2 rounded-xl bg-softGreen px-3 py-2 text-xs font-extrabold text-emerald-700">
                <CheckCircle2 size={14} />
                오늘의 소식 새 알림장 도착
              </div>
            </div>
          </div>
        </section>

        <section>
          <p className="mb-3 text-sm font-black">오늘 받은 소식</p>
          <div className="grid grid-cols-3 gap-3">
            <DashboardCard label="새 메시지" value="1건" sub="확인 필요" tone="rose" />
            <DashboardCard label="알림장 도착" value="1건" sub="오늘" tone="green" />
            <DashboardCard label="공지사항" value={`${notices.length}건`} sub="최근" tone="blue" />
          </div>
        </section>

        <button type="button" onClick={onCompose} className="primary-button w-full bg-gradient-to-r from-violet to-blue">
          <MessageCircle size={18} />
          선생님께 문의하기
        </button>

        <div className="rounded-[16px] border border-[#DFE6F2] bg-white p-4 text-sm font-semibold leading-6 text-slate-600">
          걱정되는 내용을 편하게 적으면, AI가 선생님이 확인하기 쉬운 문의문으로 정리합니다.
        </div>

        <SectionTitle title="오늘 받은 소식" action="알림장 보기" onAction={() => onTabChange("dailyNote")} />
        {dailyNotes.slice(0, 1).map((note) => (
          <article key={note.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="muted-label">{note.className}</p>
                <h3 className="mt-1 text-lg font-extrabold">{note.childName} 알림장</h3>
              </div>
              <span className="success-badge">
                <CheckCircle2 size={14} />
                확인 가능
              </span>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">{note.summary}</p>
          </article>
        ))}

        <SectionTitle title="최근 소식" action="전체 보기" onAction={() => onTabChange("messages")} />
        <CompactMessageList messages={messages.slice(0, 2)} onSelectMessage={onSelectMessage} />
      </>
    );
  }

  return (
    <>
      <section className="space-y-2">
        <p className="text-base font-black">김선생님,</p>
        <p className="text-sm font-semibold text-slate-500">오늘도 아이들과 편안한 하루 보내세요!</p>
      </section>

      <div className="grid grid-cols-3 gap-3">
        <DashboardCard label="답변 필요" value="3건" sub="확인" tone="rose" />
        <DashboardCard label="알림장 작성" value="5명" sub="진행" tone="green" />
        <DashboardCard label="공지 작성" value="1건" sub="예정" tone="blue" />
      </div>

      <section className="card">
        <p className="mb-3 text-sm font-black">빠른 시작</p>
        <div className="space-y-2">
          <QuickStartRow icon={PencilLine} label="보호자에게 전달 작성" onClick={onCompose} />
          <QuickStartRow icon={BookOpenText} label="알림장 작성" onClick={() => onTabChange("dailyNote")} />
          <QuickStartRow icon={Megaphone} label="공지사항 작성" onClick={() => onTabChange("notices")} />
        </div>
      </section>

      <SectionTitle title="최근 메시지" action="전체 보기" onAction={() => onTabChange("messages")} />
      <CompactMessageList messages={messages.slice(0, 3)} onSelectMessage={onSelectMessage} />
    </>
  );
}

function DashboardCard({
  label,
  value,
  sub,
  tone = "blue"
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "blue" | "green" | "rose";
}) {
  const toneClass = {
    blue: "bg-blue-50 border-blue-100 text-blue",
    green: "bg-softGreen border-emerald-100 text-emerald-700",
    rose: "bg-red-50 border-red-100 text-red-600"
  }[tone];

  return (
    <article className={cx("rounded-[16px] border p-4", toneClass)}>
      <p className="text-xs font-extrabold">{label}</p>
      <p className="mt-2 text-2xl font-black text-ink">{value}</p>
      <p className="mt-1 text-[11px] font-semibold text-slate-500">{sub}</p>
    </article>
  );
}

function QuickStartRow({
  icon: Icon,
  label,
  onClick
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center justify-between rounded-xl border border-line bg-white px-3 text-left text-sm font-extrabold text-ink"
    >
      <span className="flex items-center gap-2">
        <Icon size={17} className="text-blue" />
        {label}
      </span>
      <ChevronRight size={18} className="text-slate-300" />
    </button>
  );
}

function SectionTitle({
  title,
  action,
  onAction
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-black">{title}</h2>
      {action && (
        <button type="button" onClick={onAction} className="text-sm font-extrabold text-blue">
          {action}
        </button>
      )}
    </div>
  );
}

function CompactMessageList({
  messages,
  onSelectMessage
}: {
  messages: MessageItem[];
  onSelectMessage: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      {messages.map((message) => (
        <MessageCard key={message.id} message={message} onClick={() => onSelectMessage(message.id)} />
      ))}
    </div>
  );
}

function MessageList({
  role,
  messages,
  onSelectMessage,
  onCompose
}: {
  role: Role;
  messages: MessageItem[];
  onSelectMessage: (id: string) => void;
  onCompose: () => void;
}) {
  return (
    <>
      <div>
        <p className="muted-label">Messages</p>
        <h2 className="text-2xl font-black">메시지</h2>
      </div>

      <div className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-white px-3 text-slate-400">
        <Search size={17} />
        <span className="text-sm font-semibold">아이 이름 또는 보호자 이름 검색</span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {["전체", "답변 필요", "읽지 않음", "전달 완료"].map((filter, index) => (
          <span key={filter} className={cx("filter-pill shrink-0", index === 0 && "filter-pill-active")}>
            {filter}
          </span>
        ))}
      </div>

      <div className="space-y-3">
        {messages.map((message) => (
          <MessageCard key={message.id} message={message} onClick={() => onSelectMessage(message.id)} />
        ))}
      </div>

      <button type="button" onClick={onCompose} className="primary-button w-full">
        <PencilLine size={17} />
        {role === "teacher" ? "보호자에게 전달 작성" : "선생님께 문의하기"}
      </button>
    </>
  );
}

function MessageCard({ message, onClick }: { message: MessageItem; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="w-full rounded-[16px] border border-[#E3E9F4] bg-white p-3 text-left shadow-card">
      <div className="flex items-center gap-3">
        <Avatar name={message.childName} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-black">{message.senderName}</h3>
            <span className={cx("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold", statusStyle[message.status])}>
              {statusLabel[message.status]}
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-extrabold text-slate-700">{message.title}</p>
          <p className="mt-1 truncate text-xs font-semibold text-slate-400">
            {mockAiService.situationLabels[message.category]} · {message.createdAt}
          </p>
        </div>
        <ChevronRight className="shrink-0 text-slate-300" size={18} />
      </div>
    </button>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFE9D6] text-sm font-black text-[#8A481F]">
      {name.slice(0, 1)}
    </div>
  );
}

function MessageDetail({ message, onBack }: { message: MessageItem; onBack: () => void }) {
  return (
    <>
      <button type="button" onClick={onBack} className="secondary-button">
        <ArrowLeft size={17} />
        목록으로
      </button>

      <article className="card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="muted-label">{message.createdAt}</p>
            <h2 className="mt-1 text-2xl font-black">{message.title}</h2>
          </div>
          <span className="success-badge">
            <CheckCircle2 size={14} />
            전달 정리 완료
          </span>
        </div>

        <div className="mt-5 rounded-[20px] bg-slate-50 p-4">
          <p className="text-xs font-bold text-slate-400">수신자</p>
          <p className="mt-1 text-sm font-extrabold">{message.recipientName}</p>
        </div>

        <div className="mt-4">
          <p className="muted-label">최종 메시지</p>
          <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">{message.finalMessage}</p>
        </div>
      </article>
    </>
  );
}

function MessageComposer({
  role,
  onClose,
  onCompleted,
  onOpenRecord
}: {
  role: Role;
  onClose: () => void;
  onCompleted: (record: CommunicationRecord, message: MessageItem) => void;
  onOpenRecord: (recordId: string) => void;
}) {
  const meta = roleMeta[role];
  const [step, setStep] = useState<"keyword" | "ask" | "draft" | "confirm" | "sent" | "complete">("keyword");
  const [input, setInput] = useState("");
  const [askResult, setAskResult] = useState<AiAskResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState("");
  const [childName, setChildName] = useState(meta.childName);
  const [recipientName, setRecipientName] = useState(meta.recipientName);
  const [checks, setChecks] = useState([false, false, false]);
  const [completedRecordId, setCompletedRecordId] = useState<string | null>(null);

  const stepIndex = ["keyword", "ask", "draft", "confirm", "sent", "complete"].indexOf(step);
  const canSend = checks.every(Boolean) && draft.trim().length > 0;

  const loadExample = (kind: "role" | "daily" | "health") => {
    if (kind === "daily") {
      setInput(dailyExampleInput);
      return;
    }

    if (kind === "health") {
      setInput(healthExampleInput);
      return;
    }

    setInput(role === "teacher" ? teacherExampleInput : parentExampleInput);
  };

  const goAsk = () => {
    const result = mockAiService.classifyAndAsk(input, role);
    setAskResult(result);
    setAnswers({});
    setStep("ask");
  };

  const goDraft = () => {
    if (!askResult) {
      return;
    }

    setDraft(mockAiService.createDraft(role, input, answers, askResult.type));
    setStep("draft");
  };

  const sendMessage = () => {
    if (!askResult) {
      return;
    }

    const recordId = createId("record");
    const messageId = createId("message");
    const title = `${mockAiService.situationLabels[askResult.type]} 전달문`;
    const createdAt = `오늘 ${nowLabel()}`;
    const record: CommunicationRecord = {
      id: recordId,
      kind: "message",
      role,
      title,
      childName,
      recipientName,
      category: askResult.type,
      originalInput: input,
      questions: askResult.questions,
      answers,
      aiDraft: draft,
      finalMessage: draft,
      createdAt,
      completed: true
    };
    const message: MessageItem = {
      id: messageId,
      role,
      senderName: meta.name,
      recipientName,
      childName,
      title,
      preview: draft,
      finalMessage: draft,
      status: "completed",
      category: askResult.type,
      createdAt
    };

    onCompleted(record, message);
    setCompletedRecordId(recordId);
    setStep("sent");
  };

  return (
    <main className="phone-shell">
      <header className="sticky top-0 z-20 border-b border-white/80 bg-white/90 px-5 py-4 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="secondary-button px-3">
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="muted-label">{roleMeta[role].label} 작성 흐름</p>
            <h1 className="truncate text-xl font-black">{meta.inputTitle}</h1>
          </div>
        </div>
      </header>

      <div className="space-y-5 px-5 pb-10 pt-4">
        <FlowProgress currentIndex={stepIndex} />

        {step === "keyword" && (
          <section className="card">
            <div>
              <p className="muted-label">키워드 입력</p>
              <h2 className="mt-1 text-xl font-black">{meta.inputTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{meta.inputGuide}</p>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-sm font-black">상황 유형</p>
              <div className="flex flex-wrap gap-2">
                {(["daily", "request", "concern", "health"] as SituationType[]).map((type) => (
                  <span
                    key={type}
                    className={cx(
                      "rounded-full border px-3 py-2 text-xs font-extrabold",
                      type === (role === "parent" ? "concern" : "daily")
                        ? "border-blue bg-blue text-white"
                        : "border-line bg-white text-slate-500"
                    )}
                  >
                    {mockAiService.situationLabels[type]}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-400">AI가 다음 단계에서 입력 내용을 기준으로 유형을 다시 확인합니다.</p>
            </div>

            <label className="mt-5 block">
              <span className="text-sm font-black">아이 선택</span>
              <select
                value={childName}
                onChange={(event) => setChildName(event.target.value)}
                className="mt-2 min-h-12 w-full rounded-xl border border-line bg-white px-3 text-sm font-bold outline-none focus:border-blue"
              >
                <option>{meta.childName}</option>
                <option>민준</option>
                <option>하윤</option>
              </select>
            </label>

            <div className="mt-5">
              <div className="mb-2 flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-black">키워드로 입력</p>
                  <p className="mt-1 text-xs font-semibold text-slate-400">문장이 아니어도 괜찮아요.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">{input.length}/500</span>
              </div>
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value.slice(0, 500))}
                placeholder="예: 오전 자유놀이&#10;블록&#10;친구와 말다툼"
                className="min-h-[170px] w-full rounded-[16px] border border-line bg-slate-50 p-4 text-[15px] leading-7 outline-none transition focus:border-blue focus:bg-white"
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <button type="button" onClick={() => loadExample("role")} className="secondary-button px-2 text-xs">
                역할 예시
              </button>
              <button type="button" onClick={() => loadExample("daily")} className="secondary-button px-2 text-xs">
                일상 예시
              </button>
              <button type="button" onClick={() => loadExample("health")} className="secondary-button px-2 text-xs">
                건강 예시
              </button>
            </div>

            <button
              type="button"
              onClick={goAsk}
              disabled={input.trim().length === 0}
              className="primary-button mt-5 w-full"
            >
              <Sparkles size={18} />
              다음
            </button>
          </section>
        )}

        {step === "ask" && askResult && (
          <section className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="muted-label">AI 정보 보완</p>
                <h2 className="mt-1 text-xl font-black">AI가 정보를 확인하고 있어요</h2>
              </div>
              <span className={cx("rounded-full border px-3 py-1 text-xs font-extrabold", categoryStyle[askResult.type])}>
                {mockAiService.situationLabels[askResult.type]}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-500">정확한 전달을 위해 몇 가지만 여쭤볼게요. 아는 내용만 입력해 주세요.</p>

            <div className="mt-5 space-y-4">
              {askResult.questions.map((question) => (
                <label key={question.id} className="block">
                  <span className="text-sm font-extrabold text-ink">{question.label}</span>
                  <input
                    value={answers[question.id] ?? ""}
                    onChange={(event) =>
                      setAnswers((items) => ({
                        ...items,
                        [question.id]: event.target.value
                      }))
                    }
                    placeholder={question.placeholder}
                    className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-slate-50 px-4 text-sm outline-none transition focus:border-blue focus:bg-white"
                  />
                </label>
              ))}
            </div>

            <div className="mt-5 rounded-[20px] bg-blue/10 p-4 text-sm font-semibold leading-6 text-blue">
              입력하지 않은 내용은 정리문에 새로 넣지 않습니다.
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setStep("keyword")} className="secondary-button">
                이전
              </button>
              <button type="button" onClick={goDraft} className="primary-button">
                AI 정리문 만들기
              </button>
            </div>
          </section>
        )}

        {step === "draft" && askResult && (
          <section className="card">
            <p className="muted-label">AI 정리 결과</p>
            <h2 className="mt-1 text-xl font-black">의미가 바뀌지 않았는지 확인해주세요</h2>

            <div className="mt-5 rounded-[20px] bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-400">입력한 내용</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{input}</p>
            </div>

            <label className="mt-5 block">
              <span className="flex items-center gap-2 text-sm font-extrabold">
                <Sparkles size={17} className="text-violet" />
                AI 정리문
              </span>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="mt-3 min-h-[210px] w-full rounded-[22px] border border-line bg-white p-4 text-[15px] leading-7 outline-none transition focus:border-violet"
              />
            </label>

            <p className="mt-3 text-xs font-semibold leading-5 text-slate-500">
              직접 수정할 수 있습니다. AI는 입력된 정보만 바탕으로 정리했습니다.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setStep("ask")} className="secondary-button">
                이전
              </button>
              <button type="button" onClick={() => setStep("confirm")} className="primary-button">
                발송 전 확인
              </button>
            </div>
          </section>
        )}

        {step === "confirm" && (
          <section className="card">
            <p className="muted-label">발송 전 확인</p>
            <h2 className="mt-1 text-xl font-black">최종 전송 내용을 확인해주세요</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              AI는 입력된 정보만 바탕으로 정리했습니다. 전송 전 의미가 바뀌지 않았는지 확인해주세요.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-bold text-slate-400">아이 이름</span>
                <input
                  value={childName}
                  onChange={(event) => setChildName(event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-slate-50 px-4 text-sm font-bold outline-none focus:border-blue focus:bg-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-slate-400">수신자</span>
                <input
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-slate-50 px-4 text-sm font-bold outline-none focus:border-blue focus:bg-white"
                />
              </label>
            </div>

            <div className="mt-5 rounded-[22px] border border-line bg-white p-4">
              <p className="text-xs font-bold text-slate-400">최종문</p>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">{draft}</p>
            </div>

            <div className="mt-5 space-y-3">
              {[
                "입력한 사실과 다른 내용이 없는지 확인했습니다.",
                "수신자와 아이 이름을 확인했습니다.",
                "전송 후 기록 보관에 남는 것을 확인했습니다."
              ].map((label, index) => (
                <label key={label} className="flex items-start gap-3 rounded-[18px] bg-slate-50 p-3">
                  <input
                    type="checkbox"
                    checked={checks[index]}
                    onChange={(event) =>
                      setChecks((items) => items.map((item, itemIndex) => (itemIndex === index ? event.target.checked : item)))
                    }
                    className="mt-1 h-4 w-4 accent-[#4C8DFF]"
                  />
                  <span className="text-sm font-semibold leading-6 text-slate-700">{label}</span>
                </label>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setStep("draft")} className="secondary-button">
                이전
              </button>
              <button type="button" onClick={sendMessage} disabled={!canSend} className="primary-button">
                <Send size={17} />
                전송하기
              </button>
            </div>
          </section>
        )}

        {step === "sent" && (
          <CompletionCard
            title="전송 완료"
            description="최종 확인을 거친 메시지가 전송되었습니다."
            buttonLabel="전달 정리 완료 표시"
            onClick={() => setStep("complete")}
          />
        )}

        {step === "complete" && (
          <CompletionCard
            title="전달 정리 완료"
            description="원문, AI 질문, AI 정리문, 최종 전송문이 기록 보관에 저장되었습니다."
            buttonLabel="기록 보관에서 보기"
            onClick={() => {
              if (completedRecordId) {
                onOpenRecord(completedRecordId);
              }
            }}
          />
        )}
      </div>
    </main>
  );
}

function FlowProgress({ currentIndex }: { currentIndex: number }) {
  const labels = ["키워드", "보완", "정리", "확인", "전송", "완료"];
  return (
    <div className="card p-4">
      <div className="grid grid-cols-6 gap-1">
        {labels.map((label, index) => {
          const active = index <= currentIndex;
          return (
            <div key={label} className="flex flex-col items-center gap-2">
              <div
                className={cx(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-black",
                  active ? "bg-gradient-to-br from-blue to-violet text-white" : "bg-slate-100 text-slate-400"
                )}
              >
                {index < currentIndex ? <Check size={15} /> : index + 1}
              </div>
              <span className={cx("text-[10px] font-bold", active ? "text-blue" : "text-slate-400")}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CompletionCard({
  title,
  description,
  buttonLabel,
  onClick
}: {
  title: string;
  description: string;
  buttonLabel: string;
  onClick: () => void;
}) {
  return (
    <section className="card text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[28px] bg-softGreen text-emerald-600">
        <CheckCircle2 size={42} />
      </div>
      <h2 className="mt-5 text-2xl font-black">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
      <div className="mt-5 flex justify-center">
        <span className="success-badge">
          <CheckCircle2 size={14} />
          전달 정리 완료
        </span>
      </div>
      <button type="button" onClick={onClick} className="primary-button mt-6 w-full">
        {buttonLabel}
      </button>
    </section>
  );
}

function DailyNotePanel({
  role,
  notes,
  onAddDailyNote
}: {
  role: Role;
  notes: DailyNote[];
  onAddDailyNote: (note: DailyNote, record: CommunicationRecord) => void;
}) {
  const [input, setInput] = useState(dailyExampleInput);
  const [draft, setDraft] = useState("");

  const createNote = () => {
    const nextDraft = mockAiService.createDraft("teacher", input, {}, "daily");
    setDraft(nextDraft);
  };

  const saveNote = () => {
    if (!draft.trim()) {
      return;
    }

    const noteId = createId("note");
    const recordId = createId("record");
    const createdAt = `오늘 ${nowLabel()}`;
    const note: DailyNote = {
      id: noteId,
      childName: "이서",
      className: "해님반",
      summary: draft,
      meal: "입력 내용에 포함된 식사 정보를 확인해 주세요.",
      nap: "입력 내용에 포함된 낮잠 정보를 확인해 주세요.",
      mood: "오늘 활동 내용을 정리했습니다.",
      createdAt
    };
    const record: CommunicationRecord = {
      id: recordId,
      kind: "dailyNote",
      role: "teacher",
      title: "알림장 작성",
      childName: "이서",
      recipientName: "이서 보호자",
      category: "daily",
      originalInput: input,
      questions: [],
      answers: {},
      aiDraft: draft,
      finalMessage: draft,
      createdAt,
      completed: true
    };

    onAddDailyNote(note, record);
    setDraft("");
  };

  return (
    <>
      <div>
        <p className="muted-label">Daily Note</p>
        <h2 className="text-2xl font-black">알림장 작성 / 확인</h2>
      </div>

      {role === "teacher" && (
        <section className="card">
          <div className="flex items-start gap-3">
            <div className="rounded-3xl bg-softGreen p-3 text-emerald-600">
              <BookOpenText size={26} />
            </div>
            <div>
              <p className="muted-label">교사용</p>
              <h3 className="mt-1 text-lg font-extrabold">오늘 알림장 정리</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                하루 일과를 키워드로 적고 보호자가 확인하기 쉬운 문장으로 정리합니다.
              </p>
            </div>
          </div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="mt-5 min-h-[180px] w-full rounded-[22px] border border-line bg-slate-50 p-4 text-[15px] leading-7 outline-none focus:border-emerald-500 focus:bg-white"
          />
          <button
            type="button"
            onClick={createNote}
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition active:scale-[0.99]"
          >
            <Sparkles size={18} />
            알림장 정리하기
          </button>
        </section>
      )}

      {draft && (
        <section className="card">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-extrabold">알림장 확인</h3>
            <span className="success-badge">
              <CheckCircle2 size={14} />
              정리 완료
            </span>
          </div>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-slate-700">{draft}</p>
          <button
            type="button"
            onClick={saveNote}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition active:scale-[0.99]"
          >
            알림장 등록
          </button>
        </section>
      )}

      <SectionTitle title={role === "teacher" ? "등록된 알림장" : "받은 알림장"} />
      <div className="space-y-3">
        {notes.map((note) => (
          <article key={note.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="muted-label">{note.createdAt}</p>
                <h3 className="mt-1 text-lg font-extrabold">
                  {note.childName} · {note.className}
                </h3>
              </div>
              <span className="success-badge">
                <CheckCircle2 size={14} />
                확인
              </span>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <p>{note.summary}</p>
              <p>{note.meal}</p>
              <p>{note.nap}</p>
              <p>{note.mood}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function NoticePanel({
  role,
  notices,
  onAddNotice
}: {
  role: Role;
  notices: Notice[];
  onAddNotice: (notice: Notice, record: CommunicationRecord) => void;
}) {
  const [input, setInput] = useState(noticeExampleInput);
  const [draft, setDraft] = useState("");
  const [title, setTitle] = useState("금요일 숲 체험 안내");

  const createNotice = () => {
    setDraft(mockAiService.createNoticeDraft(input));
  };

  const saveNotice = () => {
    if (!draft.trim()) {
      return;
    }

    const noticeId = createId("notice");
    const recordId = createId("record");
    const createdAt = `오늘 ${nowLabel()}`;
    const notice: Notice = {
      id: noticeId,
      title,
      className: "해님반",
      body: draft,
      createdAt
    };
    const record: CommunicationRecord = {
      id: recordId,
      kind: "notice",
      role: "teacher",
      title,
      childName: "해님반",
      recipientName: "해님반 보호자",
      category: "request",
      originalInput: input,
      questions: [],
      answers: {},
      aiDraft: draft,
      finalMessage: draft,
      createdAt,
      completed: true
    };

    onAddNotice(notice, record);
    setDraft("");
  };

  return (
    <>
      <div>
        <p className="muted-label">Notice</p>
        <h2 className="text-2xl font-black">공지사항 작성 / 확인</h2>
      </div>

      {role === "teacher" && (
        <section className="card">
          <div className="flex items-start gap-3">
            <div className="rounded-3xl bg-violet-50 p-3 text-violet">
              <Megaphone size={26} />
            </div>
            <div>
              <p className="muted-label">교사용</p>
              <h3 className="mt-1 text-lg font-extrabold">공지 내용 정리</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                일정, 준비물, 변경 조건처럼 확인된 정보만 공지문으로 정리합니다.
              </p>
            </div>
          </div>
          <label className="mt-5 block">
            <span className="text-sm font-extrabold">공지 제목</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-slate-50 px-4 text-sm font-bold outline-none focus:border-violet focus:bg-white"
            />
          </label>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="mt-4 min-h-[180px] w-full rounded-[22px] border border-line bg-slate-50 p-4 text-[15px] leading-7 outline-none focus:border-violet focus:bg-white"
          />
          <button type="button" onClick={createNotice} className="primary-button mt-4 w-full">
            <Sparkles size={18} />
            공지 정리하기
          </button>
        </section>
      )}

      {draft && (
        <section className="card">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-extrabold">공지 확인</h3>
            <span className="success-badge">
              <CheckCircle2 size={14} />
              정리 완료
            </span>
          </div>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-slate-700">{draft}</p>
          <button
            type="button"
            onClick={saveNotice}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition active:scale-[0.99]"
          >
            공지 등록
          </button>
        </section>
      )}

      <SectionTitle title={role === "teacher" ? "등록된 공지" : "받은 공지"} />
      <div className="space-y-3">
        {notices.map((notice) => (
          <article key={notice.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="muted-label">
                  {notice.className} · {notice.createdAt}
                </p>
                <h3 className="mt-1 text-lg font-extrabold">{notice.title}</h3>
              </div>
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet">공지</span>
            </div>
            <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-slate-700">{notice.body}</p>
          </article>
        ))}
      </div>
    </>
  );
}

function RecordList({
  records,
  onSelectRecord
}: {
  records: CommunicationRecord[];
  onSelectRecord: (id: string) => void;
}) {
  return (
    <>
      <div>
        <p className="muted-label">Archive</p>
        <h2 className="text-2xl font-black">기록 보관</h2>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["전체", "메시지", "알림장", "공지"].map((filter, index) => (
          <span key={filter} className={cx("filter-pill shrink-0", index === 0 && "filter-pill-active")}>
            {filter}
          </span>
        ))}
      </div>
      <div className="space-y-3">
        {records.map((record) => (
          <button
            key={record.id}
            type="button"
            onClick={() => onSelectRecord(record.id)}
            className="card w-full text-left"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="success-badge">
                    <CheckCircle2 size={14} />
                    전달 정리 완료
                  </span>
                  <span className={cx("rounded-full border px-3 py-1 text-xs font-bold", categoryStyle[record.category])}>
                    {mockAiService.situationLabels[record.category]}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-extrabold">{record.title}</h3>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  {record.childName} → {record.recipientName}
                </p>
              </div>
              <ChevronRight className="mt-7 shrink-0 text-slate-300" size={20} />
            </div>
            <p className="mt-4 text-xs font-semibold text-slate-400">{record.createdAt}</p>
          </button>
        ))}
      </div>
    </>
  );
}

function RecordDetail({ record, onBack }: { record: CommunicationRecord; onBack: () => void }) {
  return (
    <>
      <button type="button" onClick={onBack} className="secondary-button">
        <ArrowLeft size={17} />
        기록 목록
      </button>
      <article className="card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="muted-label">{record.createdAt}</p>
            <h2 className="mt-1 text-2xl font-black">{record.title}</h2>
          </div>
          <span className="success-badge">
            <CheckCircle2 size={14} />
            전달 정리 완료
          </span>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2">
          {["원문", "AI 질문", "정리문", "최종문"].map((label, index) => (
            <span
              key={label}
              className={cx(
                "rounded-full px-2 py-2 text-center text-[11px] font-extrabold",
                index === 2 ? "bg-blue text-white" : "bg-slate-100 text-slate-500"
              )}
            >
              {index + 1} {label}
            </span>
          ))}
        </div>

        <RecordBlock title="원문" body={record.originalInput} />

        <div className="mt-5">
          <p className="muted-label">AI 질문</p>
          {record.questions.length === 0 ? (
            <p className="mt-3 rounded-[20px] bg-slate-50 p-4 text-sm font-semibold text-slate-500">
              추가 질문 없이 입력 정보로 정리했습니다.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {record.questions.map((question) => (
                <div key={question.id} className="rounded-[20px] bg-slate-50 p-4">
                  <p className="text-sm font-extrabold text-ink">{question.label}</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {record.answers[question.id] || "입력 없음"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <RecordBlock title="AI 정리문" body={record.aiDraft} />
        <RecordBlock title="최종 전송문" body={record.finalMessage} />
      </article>
    </>
  );
}

function RecordBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-5">
      <p className="muted-label">{title}</p>
      <p className="mt-3 whitespace-pre-line rounded-[20px] bg-slate-50 p-4 text-[15px] leading-7 text-slate-700">
        {body}
      </p>
    </div>
  );
}
