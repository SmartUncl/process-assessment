export type SurveyKey = "client_communications" | "medical_workflow";
export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;

export type SurveyOption = {
  value: string;
  label: string;
};

export type SurveyQuestion = {
  id: string;
  label: string;
  hint?: string;
  type: "text" | "single" | "multiple";
  required?: boolean;
  maxSelections?: number;
  options?: SurveyOption[];
};

export type Qualification = {
  score: number;
  priority: "Высокий" | "Средний" | "Низкий";
  reasons: string[];
};

export type SurveyDefinition = {
  key: SurveyKey;
  eyebrow: string;
  title: string;
  description: string;
  questions: SurveyQuestion[];
  qualify: (answers: Answers) => Qualification;
};

const option = (value: string, label: string): SurveyOption => ({ value, label });

function includes(answers: Answers, question: string, value: string) {
  const answer = answers[question];
  return Array.isArray(answer) && answer.includes(value);
}

function scoreByValue(answers: Answers, question: string, scores: Record<string, number>) {
  const answer = answers[question];
  return typeof answer === "string" ? scores[answer] ?? 0 : 0;
}

function scorePains(answers: Answers, question: string) {
  const answer = answers[question];
  if (!Array.isArray(answer) || answer.includes("none")) return 0;
  return Math.min(answer.length, 3);
}

function priorityFor(score: number, high: number, medium: number): Qualification["priority"] {
  if (score >= high) return "Высокий";
  if (score >= medium) return "Средний";
  return "Низкий";
}

const clientCommunications: SurveyDefinition = {
  key: "client_communications",
  eyebrow: "Оценка процессов · 2–3 минуты",
  title: "Как устроена работа с клиентскими коммуникациями",
  description:
    "Ответьте на несколько коротких вопросов. Это поможет объективно оценить текущие процессы общения с клиентами.",
  questions: [
    {
      id: "company",
      label: "Название компании",
      hint: "Единственное поле со свободным ответом",
      type: "text",
      required: true,
    },
    {
      id: "team_size",
      label: "Сколько сотрудников регулярно общаются с клиентами?",
      type: "single",
      required: true,
      options: [
        option("1_5", "1–5 сотрудников"),
        option("6_20", "6–20 сотрудников"),
        option("21_50", "21–50 сотрудников"),
        option("51_100", "51–100 сотрудников"),
        option("100_plus", "Более 100 сотрудников"),
      ],
    },
    {
      id: "monthly_volume",
      label: "Сколько клиентских коммуникаций происходит примерно за месяц?",
      type: "single",
      required: true,
      options: [
        option("under_300", "До 300"),
        option("300_1000", "300–1 000"),
        option("1001_5000", "1 001–5 000"),
        option("5001_20000", "5 001–20 000"),
        option("20000_plus", "Более 20 000"),
        option("unknown", "Затрудняюсь ответить"),
      ],
    },
    {
      id: "channels",
      label: "Какие каналы общения используются?",
      hint: "Можно выбрать несколько вариантов",
      type: "multiple",
      required: true,
      options: [
        option("calls", "Телефонные звонки"),
        option("chats", "Чаты и мессенджеры"),
        option("email", "Электронная почта"),
        option("video", "Видеовстречи"),
        option("offline", "Личные встречи"),
      ],
    },
    {
      id: "storage",
      label: "Записываются или сохраняются ли клиентские коммуникации?",
      type: "single",
      required: true,
      options: [
        option("most", "Все или большинство"),
        option("part", "Только часть"),
        option("none", "Не сохраняются"),
        option("unknown", "Затрудняюсь ответить"),
      ],
    },
    {
      id: "quality_control",
      label: "Как сейчас контролируется качество общения сотрудников?",
      type: "single",
      required: true,
      options: [
        option("none", "Не контролируется системно"),
        option("manual", "Выборочная ручная проверка"),
        option("crm", "CRM и чек-листы"),
        option("analytics", "Специализированная аналитическая система"),
      ],
    },
    {
      id: "pains",
      label: "Какие задачи наиболее актуальны?",
      hint: "Выберите до трёх вариантов",
      type: "multiple",
      required: true,
      maxSelections: 3,
      options: [
        option("sales", "Снижение потерь продаж"),
        option("service", "Жалобы и качество сервиса"),
        option("churn", "Причины отказов и ухода клиентов"),
        option("training", "Обучение сотрудников"),
        option("manual", "Слишком много ручного контроля"),
        option("insights", "Выявление потребностей и возражений"),
        option("none", "Актуальных проблем нет"),
      ],
    },
    {
      id: "systems",
      label: "Используются ли CRM и телефония?",
      type: "single",
      required: true,
      options: [
        option("both", "Используются обе системы"),
        option("crm", "Только CRM"),
        option("telephony", "Только телефония"),
        option("none", "Не используются"),
        option("unknown", "Затрудняюсь ответить"),
      ],
    },
    {
      id: "priority",
      label: "Насколько актуальна автоматизация анализа коммуникаций в ближайшие 6 месяцев?",
      type: "single",
      required: true,
      options: [
        option("high", "Высокий приоритет"),
        option("explore", "Интересно изучить возможности"),
        option("low", "Пока не является приоритетом"),
      ],
    },
  ],
  qualify(answers) {
    let score = 0;
    const reasons: string[] = [];
    score += scoreByValue(answers, "team_size", {
      "6_20": 1,
      "21_50": 2,
      "51_100": 3,
      "100_plus": 4,
    });
    const volumeScore = scoreByValue(answers, "monthly_volume", {
      "300_1000": 1,
      "1001_5000": 2,
      "5001_20000": 3,
      "20000_plus": 4,
    });
    score += volumeScore;
    if (volumeScore >= 2) reasons.push("значимый объём коммуникаций");
    const channelScore = Math.min(
      ["calls", "chats", "video", "offline"].filter((value) =>
        includes(answers, "channels", value),
      ).length,
      2,
    );
    score += channelScore;
    const storageScore = scoreByValue(answers, "storage", { most: 2, part: 1 });
    score += storageScore;
    if (storageScore > 0) reasons.push("есть доступные записи коммуникаций");
    const qualityScore = scoreByValue(answers, "quality_control", {
      none: 2,
      manual: 2,
      crm: 1,
    });
    score += qualityScore;
    if (["none", "manual"].includes(String(answers.quality_control))) {
      reasons.push("контроль отсутствует или выполняется вручную");
    }
    const painScore = scorePains(answers, "pains");
    score += painScore;
    if (painScore >= 2) reasons.push("несколько выраженных бизнес-задач");
    score += scoreByValue(answers, "systems", { both: 2, crm: 1, telephony: 1 });
    const priorityScore = scoreByValue(answers, "priority", { high: 3, explore: 1 });
    score += priorityScore;
    if (answers.priority === "high") reasons.push("автоматизация в высоком приоритете");
    if (!reasons.length) reasons.push("потребность пока выражена слабо");
    return { score, priority: priorityFor(score, 12, 7), reasons };
  },
};

const medicalWorkflow: SurveyDefinition = {
  key: "medical_workflow",
  eyebrow: "Оценка процессов · 2–3 минуты",
  title: "Как устроен процесс медицинского приёма",
  description:
    "Ответьте на несколько коротких вопросов. Это поможет оценить нагрузку на врачей и качество текущего процесса.",
  questions: [
    {
      id: "company",
      label: "Название клиники или медицинской организации",
      hint: "Единственное поле со свободным ответом",
      type: "text",
      required: true,
    },
    {
      id: "profile",
      label: "Какой у организации профиль?",
      type: "single",
      required: true,
      options: [
        option("multidisciplinary", "Многопрофильная клиника"),
        option("dental", "Стоматология"),
        option("diagnostics", "Диагностический центр"),
        option("specialized", "Специализированная клиника"),
        option("network", "Сеть медицинских центров"),
        option("other", "Другой профиль"),
      ],
    },
    {
      id: "doctors",
      label: "Сколько врачей регулярно ведут приём?",
      type: "single",
      required: true,
      options: [
        option("1_5", "1–5 врачей"),
        option("6_20", "6–20 врачей"),
        option("21_50", "21–50 врачей"),
        option("50_plus", "Более 50 врачей"),
      ],
    },
    {
      id: "monthly_visits",
      label: "Сколько врачебных приёмов проводится примерно за месяц?",
      type: "single",
      required: true,
      options: [
        option("under_300", "До 300"),
        option("300_1000", "300–1 000"),
        option("1001_3000", "1 001–3 000"),
        option("3000_plus", "Более 3 000"),
        option("unknown", "Затрудняюсь ответить"),
      ],
    },
    {
      id: "chart_timing",
      label: "Когда врачи обычно заполняют медицинскую карту?",
      type: "single",
      required: true,
      options: [
        option("during", "Во время приёма"),
        option("right_after", "Сразу после приёма"),
        option("later", "В конце смены или позднее"),
        option("mixed", "Процесс отличается у разных врачей"),
      ],
    },
    {
      id: "documentation_time",
      label: "Сколько времени обычно требуется врачу на оформление информации после приёма?",
      type: "single",
      required: true,
      options: [
        option("none", "Практически не требуется"),
        option("under_5", "До 5 минут"),
        option("5_10", "5–10 минут"),
        option("over_10", "Более 10 минут"),
        option("unknown", "Затрудняюсь ответить"),
      ],
    },
    {
      id: "mis",
      label: "Используется ли медицинская информационная система (МИС)?",
      type: "single",
      required: true,
      options: [
        option("one", "Да, одна система"),
        option("several", "Используется несколько систем"),
        option("none", "Не используется"),
        option("unknown", "Затрудняюсь ответить"),
      ],
    },
    {
      id: "pains",
      label: "Какие задачи наиболее актуальны?",
      hint: "Выберите до трёх вариантов",
      type: "multiple",
      required: true,
      maxSelections: 3,
      options: [
        option("computer", "Врач отвлекается на компьютер"),
        option("after", "Карты заполняются после приёма"),
        option("completeness", "Неполное заполнение документации"),
        option("quality", "Контроль качества приёма"),
        option("conflicts", "Разрешение спорных ситуаций"),
        option("prescriptions", "Контроль назначений"),
        option("repeat", "Повышение повторных посещений"),
        option("none", "Актуальных проблем нет"),
      ],
    },
    {
      id: "priority",
      label: "Насколько актуальна автоматизация записи и оформления приёма?",
      type: "single",
      required: true,
      options: [
        option("high", "Высокий приоритет"),
        option("explore", "Интересно изучить возможности"),
        option("low", "Пока не является приоритетом"),
      ],
    },
  ],
  qualify(answers) {
    let score = 0;
    const reasons: string[] = [];
    const doctorsScore = scoreByValue(answers, "doctors", {
      "6_20": 1,
      "21_50": 2,
      "50_plus": 3,
    });
    score += doctorsScore;
    if (doctorsScore >= 2) reasons.push("большая врачебная команда");
    const visitsScore = scoreByValue(answers, "monthly_visits", {
      "300_1000": 1,
      "1001_3000": 2,
      "3000_plus": 3,
    });
    score += visitsScore;
    if (visitsScore >= 2) reasons.push("значимый объём врачебных приёмов");
    const chartScore = scoreByValue(answers, "chart_timing", {
      during: 1,
      right_after: 2,
      later: 3,
      mixed: 2,
    });
    score += chartScore;
    if (["right_after", "later", "mixed"].includes(String(answers.chart_timing))) {
      reasons.push("оформление карты выходит за рамки приёма");
    }
    const timeScore = scoreByValue(answers, "documentation_time", {
      under_5: 1,
      "5_10": 2,
      over_10: 3,
    });
    score += timeScore;
    if (timeScore >= 2) reasons.push("заметная нагрузка на оформление документации");
    const misScore = scoreByValue(answers, "mis", { one: 1, several: 1 });
    score += misScore;
    if (misScore) reasons.push("используется МИС");
    const painScore = scorePains(answers, "pains");
    score += painScore;
    if (painScore >= 2) reasons.push("несколько выраженных задач приёма");
    const priorityScore = scoreByValue(answers, "priority", { high: 3, explore: 1 });
    score += priorityScore;
    if (answers.priority === "high") reasons.push("автоматизация в высоком приоритете");
    if (!reasons.length) reasons.push("потребность пока выражена слабо");
    return { score, priority: priorityFor(score, 10, 6), reasons };
  },
};

export const surveys: Record<SurveyKey, SurveyDefinition> = {
  client_communications: clientCommunications,
  medical_workflow: medicalWorkflow,
};

export function humanizeAnswers(definition: SurveyDefinition, answers: Answers) {
  return definition.questions.reduce<Record<string, string>>((result, question) => {
    const value = answers[question.id];
    if (question.type === "text") {
      result[question.label] = typeof value === "string" ? value.trim() : "";
      return result;
    }
    const labels = new Map((question.options ?? []).map((item) => [item.value, item.label]));
    result[question.label] = Array.isArray(value)
      ? value.map((item) => labels.get(item) ?? item).join("; ")
      : labels.get(String(value)) ?? String(value ?? "");
    return result;
  }, {});
}
