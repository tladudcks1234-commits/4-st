import type { LucideIcon } from "lucide-react";

export type Role = "teacher" | "parent";

export type SituationType = "daily" | "request" | "concern" | "health";

export type TabKey = "home" | "messages" | "dailyNote" | "notices" | "records";

export type MessageStatus = "completed" | "needsReply" | "unread";

export type RecordKind = "message" | "dailyNote" | "notice";

export type ComposeStep = "keyword" | "ask" | "draft" | "confirm" | "sent" | "complete";

export type SituationMeta = {
  type: SituationType;
  label: string;
  tone: string;
};

export type AiQuestion = {
  id: string;
  label: string;
  placeholder: string;
};

export type AiAskResult = {
  type: SituationType;
  questions: AiQuestion[];
};

export type MessageItem = {
  id: string;
  role: Role;
  senderName: string;
  recipientName: string;
  childName: string;
  title: string;
  preview: string;
  finalMessage: string;
  status: MessageStatus;
  category: SituationType;
  createdAt: string;
};

export type CommunicationRecord = {
  id: string;
  kind: RecordKind;
  role: Role;
  title: string;
  childName: string;
  recipientName: string;
  category: SituationType;
  originalInput: string;
  questions: AiQuestion[];
  answers: Record<string, string>;
  aiDraft: string;
  finalMessage: string;
  createdAt: string;
  completed: boolean;
};

export type DailyNote = {
  id: string;
  childName: string;
  className: string;
  summary: string;
  meal: string;
  nap: string;
  mood: string;
  createdAt: string;
};

export type Notice = {
  id: string;
  title: string;
  className: string;
  body: string;
  createdAt: string;
};

export type TabItem = {
  key: TabKey;
  label: string;
  icon: LucideIcon;
};
