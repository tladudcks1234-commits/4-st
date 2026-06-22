import type { CommunicationRecord, DailyNote, MessageItem, Notice } from "@/lib/types";

export const teacherExampleInput = `오전 자유놀이
블록
친구와 말다툼
교사가 이야기 들음
이후 다시 놀이
다친 곳 없음
특별 요청 없음`;

export const parentExampleInput = `하원 후 울음
친구가 밀었다고 말함
팔 아프다고 함
멍은 안 보임
상황 확인 원함`;

export const healthExampleInput = `오전 바깥놀이
넘어짐
오른쪽 무릎
소독
이후 활동함`;

export const dailyExampleInput = `점심 조금 남김
낮잠 40분
바깥놀이 참여
친구와 블록놀이`;

export const noticeExampleInput = `금요일 숲 체험
편한 복장
운동화
물통
9시까지 등원
비 오면 실내활동 변경`;

export const initialMessages: MessageItem[] = [
  {
    id: "msg-1",
    role: "teacher",
    senderName: "해님반 김선생님",
    recipientName: "이서 보호자",
    childName: "이서",
    title: "오전 자유놀이 중 있었던 일",
    preview: "오늘 오전 자유놀이 시간에 블록을 함께 사용하는 과정에서 친구와 말다툼이 있었습니다.",
    finalMessage:
      "오늘 오전 자유놀이 시간에 블록을 함께 사용하는 과정에서 친구와 말다툼이 있었습니다. 교사가 두 아이의 이야기를 들으며 상황을 정리했고, 이후 아이는 다시 놀이에 참여했습니다. 다친 곳은 없었습니다.",
    status: "completed",
    category: "concern",
    createdAt: "오늘 10:42"
  },
  {
    id: "msg-2",
    role: "parent",
    senderName: "이서 보호자",
    recipientName: "해님반 김선생님",
    childName: "이서",
    title: "하원 후 확인 문의",
    preview: "선생님, 아이가 하원 후 친구가 자신을 밀었다고 이야기했습니다.",
    finalMessage:
      "선생님, 아이가 하원 후 친구가 자신을 밀었다고 이야기했고 팔이 아프다고 말해 상황을 확인하고 싶습니다. 현재 눈에 보이는 멍이나 상처는 없지만, 원에서 관련 상황이 있었는지 확인 부탁드립니다.",
    status: "needsReply",
    category: "concern",
    createdAt: "어제 18:08"
  },
  {
    id: "msg-3",
    role: "teacher",
    senderName: "해님반 김선생님",
    recipientName: "민아 보호자",
    childName: "민아",
    title: "오늘 일상 공유",
    preview: "오늘은 바깥놀이에 참여했고, 친구와 함께 블록놀이를 했습니다.",
    finalMessage:
      "오늘은 바깥놀이에 참여했고, 친구와 함께 블록놀이를 했습니다. 점심은 조금 남겼고, 낮잠은 약 40분 정도 잤습니다.",
    status: "unread",
    category: "daily",
    createdAt: "월요일 15:20"
  }
];

export const initialRecords: CommunicationRecord[] = [
  {
    id: "rec-1",
    kind: "message",
    role: "teacher",
    title: "오전 자유놀이 중 있었던 일",
    childName: "이서",
    recipientName: "이서 보호자",
    category: "concern",
    originalInput: teacherExampleInput,
    questions: [
      {
        id: "concern-event",
        label: "교사가 확인한 상황은 무엇인가요?",
        placeholder: ""
      },
      {
        id: "concern-after",
        label: "이후 아이의 상태나 활동은 어땠나요?",
        placeholder: ""
      }
    ],
    answers: {
      "concern-event": "친구와 말다툼 후 교사가 이야기 들음",
      "concern-after": "이후 다시 놀이, 다친 곳 없음"
    },
    aiDraft:
      "오늘 오전 자유놀이 시간에 블록을 함께 사용하는 과정에서 친구와 말다툼이 있었습니다. 교사가 두 아이의 이야기를 들으며 상황을 정리했고, 이후 아이는 다시 놀이에 참여했습니다. 다친 곳은 없었습니다.",
    finalMessage:
      "오늘 오전 자유놀이 시간에 블록을 함께 사용하는 과정에서 친구와 말다툼이 있었습니다. 교사가 두 아이의 이야기를 들으며 상황을 정리했고, 이후 아이는 다시 놀이에 참여했습니다. 다친 곳은 없었습니다.",
    createdAt: "오늘 10:45",
    completed: true
  },
  {
    id: "rec-2",
    kind: "notice",
    role: "teacher",
    title: "금요일 숲 체험 안내",
    childName: "해님반",
    recipientName: "해님반 보호자",
    category: "request",
    originalInput: noticeExampleInput,
    questions: [],
    answers: {},
    aiDraft:
      "안녕하세요. 이번 주 금요일 해님반은 숲 체험 활동을 진행할 예정입니다. 아이들은 편한 복장과 운동화를 착용해 등원해 주세요. 개인 물통도 함께 준비 부탁드립니다. 당일에는 오전 9시까지 등원해 주시면 감사하겠습니다. 우천 시에는 실내활동으로 변경될 수 있습니다.",
    finalMessage:
      "안녕하세요. 이번 주 금요일 해님반은 숲 체험 활동을 진행할 예정입니다. 아이들은 편한 복장과 운동화를 착용해 등원해 주세요. 개인 물통도 함께 준비 부탁드립니다. 당일에는 오전 9시까지 등원해 주시면 감사하겠습니다. 우천 시에는 실내활동으로 변경될 수 있습니다.",
    createdAt: "어제 16:30",
    completed: true
  }
];

export const initialDailyNotes: DailyNote[] = [
  {
    id: "note-1",
    childName: "이서",
    className: "해님반",
    summary: "바깥놀이에 참여했고 친구와 함께 블록놀이를 했습니다.",
    meal: "점심은 조금 남겼습니다.",
    nap: "낮잠은 약 40분 정도 잤습니다.",
    mood: "오후 활동에 차분히 참여했습니다.",
    createdAt: "오늘"
  }
];

export const initialNotices: Notice[] = [
  {
    id: "notice-1",
    title: "금요일 숲 체험 안내",
    className: "해님반",
    body: "안녕하세요. 이번 주 금요일 해님반은 숲 체험 활동을 진행할 예정입니다. 아이들은 편한 복장과 운동화를 착용해 등원해 주세요. 개인 물통도 함께 준비 부탁드립니다. 당일에는 오전 9시까지 등원해 주시면 감사하겠습니다. 우천 시에는 실내활동으로 변경될 수 있습니다.",
    createdAt: "어제"
  }
];
