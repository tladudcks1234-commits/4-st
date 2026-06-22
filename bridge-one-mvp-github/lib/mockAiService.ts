import type { AiAskResult, AiQuestion, Role, SituationType } from "@/lib/types";

const situationLabels: Record<SituationType, string> = {
  daily: "일상 공유",
  request: "문의 / 요청",
  concern: "우려 / 확인",
  health: "안전 / 건강"
};

const questionBank: Record<Role, Record<SituationType, AiQuestion[]>> = {
  teacher: {
    daily: [
      {
        id: "daily-activity",
        label: "함께 전달하면 좋은 활동이 있나요?",
        placeholder: "예: 바깥놀이, 미술, 블록놀이"
      },
      {
        id: "daily-routine",
        label: "식사나 낮잠처럼 확인된 생활 정보가 있나요?",
        placeholder: "예: 점심 조금 남김, 낮잠 40분"
      },
      {
        id: "daily-note",
        label: "보호자에게 꼭 공유할 사실이 더 있나요?",
        placeholder: "아는 내용만 적어주세요"
      }
    ],
    request: [
      {
        id: "request-item",
        label: "보호자에게 확인받을 내용은 무엇인가요?",
        placeholder: "예: 준비물, 등원 시간, 하원 방식"
      },
      {
        id: "request-date",
        label: "날짜나 시간이 정해져 있나요?",
        placeholder: "예: 금요일 오전 9시"
      },
      {
        id: "request-extra",
        label: "추가로 전달할 조건이 있나요?",
        placeholder: "예: 비가 오면 실내 활동"
      }
    ],
    concern: [
      {
        id: "concern-event",
        label: "교사가 확인한 상황은 무엇인가요?",
        placeholder: "예: 자유놀이 중 친구와 말다툼"
      },
      {
        id: "concern-after",
        label: "이후 아이의 상태나 활동은 어땠나요?",
        placeholder: "예: 다시 놀이에 참여함"
      },
      {
        id: "concern-request",
        label: "보호자에게 별도로 요청할 내용이 있나요?",
        placeholder: "없으면 비워두셔도 됩니다"
      }
    ],
    health: [
      {
        id: "health-when",
        label: "언제, 어디에서 있었나요?",
        placeholder: "예: 오전 바깥놀이 중"
      },
      {
        id: "health-check",
        label: "확인된 부위나 상태가 있나요?",
        placeholder: "예: 오른쪽 무릎 확인"
      },
      {
        id: "health-after",
        label: "이후 아이는 어떻게 지냈나요?",
        placeholder: "예: 소독 후 활동을 이어감"
      }
    ]
  },
  parent: {
    daily: [
      {
        id: "parent-daily-topic",
        label: "선생님께 공유하고 싶은 아이의 모습이 있나요?",
        placeholder: "예: 아침에 피곤해 보였음"
      },
      {
        id: "parent-daily-context",
        label: "원에서 참고하면 좋은 생활 정보가 있나요?",
        placeholder: "예: 어제 늦게 잠듦"
      },
      {
        id: "parent-daily-extra",
        label: "추가로 확인된 사실이 있나요?",
        placeholder: "아는 내용만 적어주세요"
      }
    ],
    request: [
      {
        id: "parent-request-main",
        label: "확인하거나 요청하고 싶은 내용은 무엇인가요?",
        placeholder: "예: 하원 시간 변경 가능 여부"
      },
      {
        id: "parent-request-time",
        label: "관련된 날짜나 시간이 있나요?",
        placeholder: "예: 오늘 오후 4시"
      },
      {
        id: "parent-request-extra",
        label: "선생님이 함께 확인하면 좋은 정보가 있나요?",
        placeholder: "없으면 비워두셔도 됩니다"
      }
    ],
    concern: [
      {
        id: "parent-concern-child",
        label: "아이가 어떤 상황이라고 말했나요?",
        placeholder: "예: 친구가 밀었다고 말함"
      },
      {
        id: "parent-concern-state",
        label: "현재 보이는 상태가 있나요?",
        placeholder: "예: 팔이 아프다고 함, 멍은 안 보임"
      },
      {
        id: "parent-concern-check",
        label: "원에서 확인받고 싶은 부분이 있나요?",
        placeholder: "예: 관련 상황 확인 원함"
      }
    ],
    health: [
      {
        id: "parent-health-state",
        label: "아이의 현재 상태는 어떤가요?",
        placeholder: "예: 아침에 기침이 조금 있음"
      },
      {
        id: "parent-health-info",
        label: "원에서 참고해야 할 정보가 있나요?",
        placeholder: "예: 약은 보내지 않음"
      },
      {
        id: "parent-health-check",
        label: "선생님께 확인받고 싶은 부분이 있나요?",
        placeholder: "없으면 비워두셔도 됩니다"
      }
    ]
  }
};

const categoryKeywords: Array<{ type: SituationType; words: string[] }> = [
  {
    type: "health",
    words: ["넘어", "무릎", "열", "구토", "약", "알레르기", "소독", "상처", "팔 아프", "아픔"]
  },
  {
    type: "concern",
    words: ["울음", "울", "밀었다", "밀", "아프다", "상황 확인", "말다툼", "다툼", "멍", "다친 곳"]
  },
  {
    type: "request",
    words: ["준비물", "하원", "요청", "확인", "등원", "물통", "복장", "운동화"]
  },
  {
    type: "daily",
    words: ["놀이", "식사", "점심", "낮잠", "바깥놀이", "블록", "참여"]
  }
];

function includesAny(input: string, words: string[]) {
  return words.some((word) => input.includes(word));
}

function splitFacts(input: string, answers?: Record<string, string>) {
  const answerValues = answers ? Object.values(answers) : [];
  return [...input.split(/\n+/), ...answerValues]
    .map((line) => line.trim())
    .filter(Boolean)
    .map(maskPeerNames);
}

function maskPeerNames(text: string) {
  const knownNames = ["민준", "서준", "도윤", "하준", "지호", "서아", "하윤", "지아", "지우", "수아"];
  return knownNames.reduce((next, name) => next.replaceAll(name, "친구"), text);
}

function punctuate(text: string) {
  if (/[.!?。]$/.test(text)) {
    return text;
  }

  return `${text}.`;
}

function genericDraft(role: Role, type: SituationType, input: string, answers?: Record<string, string>) {
  const facts = splitFacts(input, answers);
  const joinedFacts = facts.map(punctuate).join(" ");

  if (!joinedFacts) {
    return "";
  }

  if (role === "parent") {
    return `선생님, 확인 부탁드릴 내용입니다. ${joinedFacts}`;
  }

  if (type === "health") {
    return `보호자님께 전달드립니다. ${joinedFacts}`;
  }

  return `오늘 확인된 내용을 전달드립니다. ${joinedFacts}`;
}

export const mockAiService = {
  situationLabels,

  classifyAndAsk(input: string, role: Role): AiAskResult {
    const normalizedInput = input.toLowerCase();
    const matchedType =
      categoryKeywords.find((item) => includesAny(normalizedInput, item.words))?.type ?? "daily";

    return {
      type: matchedType,
      questions: questionBank[role][matchedType]
    };
  },

  createDraft(role: Role, input: string, answers: Record<string, string>, forcedType?: SituationType) {
    const normalizedInput = input.replace(/\s+/g, " ");
    const type = forcedType ?? this.classifyAndAsk(input, role).type;

    if (role === "teacher" && normalizedInput.includes("오전 자유놀이") && normalizedInput.includes("말다툼")) {
      return "오늘 오전 자유놀이 시간에 블록을 함께 사용하는 과정에서 친구와 말다툼이 있었습니다. 교사가 두 아이의 이야기를 들으며 상황을 정리했고, 이후 아이는 다시 놀이에 참여했습니다. 다친 곳은 없었습니다.";
    }

    if (role === "parent" && normalizedInput.includes("하원 후 울음") && normalizedInput.includes("팔 아프")) {
      return "선생님, 아이가 하원 후 친구가 자신을 밀었다고 이야기했고 팔이 아프다고 말해 상황을 확인하고 싶습니다. 현재 눈에 보이는 멍이나 상처는 없지만, 원에서 관련 상황이 있었는지 확인 부탁드립니다.";
    }

    if (normalizedInput.includes("오전 바깥놀이") && normalizedInput.includes("넘어")) {
      return "오늘 오전 바깥놀이 중 아이가 넘어져 오른쪽 무릎을 확인했습니다. 교사가 상처 부위를 소독했고, 이후 아이는 활동을 이어갔습니다.";
    }

    if (normalizedInput.includes("점심 조금 남김") && normalizedInput.includes("낮잠 40분")) {
      return "오늘은 바깥놀이에 참여했고, 친구와 함께 블록놀이를 했습니다. 점심은 조금 남겼고, 낮잠은 약 40분 정도 잤습니다.";
    }

    return genericDraft(role, type, input, answers);
  },

  createNoticeDraft(input: string) {
    const normalizedInput = input.replace(/\s+/g, " ");

    if (normalizedInput.includes("금요일 숲 체험") && normalizedInput.includes("물통")) {
      return "안녕하세요. 이번 주 금요일 해님반은 숲 체험 활동을 진행할 예정입니다. 아이들은 편한 복장과 운동화를 착용해 등원해 주세요. 개인 물통도 함께 준비 부탁드립니다. 당일에는 오전 9시까지 등원해 주시면 감사하겠습니다. 우천 시에는 실내활동으로 변경될 수 있습니다.";
    }

    const facts = splitFacts(input);
    return facts.length > 0 ? `안녕하세요. ${facts.map(punctuate).join(" ")}` : "";
  }
};
