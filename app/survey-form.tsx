"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  Answers,
  humanizeAnswers,
  SurveyKey,
  SurveyQuestion,
  surveys,
} from "./survey-data";

const SHEETS_ENDPOINT = "https://script.google.com/macros/s/AKfycbwB4M0I6NW66111k4ujeUB4MTmLHA2fQ6VqGZ029LkuUgcF26ITB2jQkPYfUjVfyDYA/exec";

type Status = "idle" | "sending" | "success" | "error";

function answerExists(question: SurveyQuestion, value: Answers[string] | undefined) {
  if (!question.required) return true;
  if (Array.isArray(value)) return value.length > 0;
  return typeof value === "string" && value.trim().length > 0;
}

export function SurveyForm({ surveyKey }: { surveyKey: SurveyKey }) {
  const definition = surveys[surveyKey];
  const [answers, setAnswers] = useState<Answers>({});
  const partner = useRef("direct");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [missingQuestionId, setMissingQuestionId] = useState("");
  const [honeypot, setHoneypot] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("p") || params.get("partner");
    if (ref && /^[a-zA-Z0-9_-]{1,64}$/.test(ref)) partner.current = ref;
  }, []);

  const completed = useMemo(
    () =>
      definition.questions.filter((question) =>
        answerExists(question, answers[question.id]),
      ).length,
    [answers, definition.questions],
  );
  const progress = Math.round((completed / definition.questions.length) * 100);

  function setSingle(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
    setMissingQuestionId((current) => (current === questionId ? "" : current));
    setError("");
  }

  function toggleMultiple(question: SurveyQuestion, value: string) {
    setAnswers((current) => {
      const existing = Array.isArray(current[question.id])
        ? (current[question.id] as string[])
        : [];
      if (value === "none") return { ...current, [question.id]: ["none"] };
      const withoutNone = existing.filter((item) => item !== "none");
      const next = withoutNone.includes(value)
        ? withoutNone.filter((item) => item !== value)
        : [...withoutNone, value];
      if (question.maxSelections && next.length > question.maxSelections) return current;
      return { ...current, [question.id]: next };
    });
    setMissingQuestionId((current) =>
      current === question.id ? "" : current,
    );
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (honeypot) return;
    const missing = definition.questions.find(
      (question) => !answerExists(question, answers[question.id]),
    );
    if (missing) {
      setError("Пожалуйста, ответьте на выделенный вопрос.");
      setMissingQuestionId(missing.id);
      const missingQuestion = document.getElementById(`question-${missing.id}`);
      missingQuestion?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      missingQuestion?.querySelector<HTMLElement>("input")?.focus({
        preventScroll: true,
      });
      return;
    }
    if (SHEETS_ENDPOINT.startsWith("__")) {
      setError("Форма пока не подключена к таблице. Попробуйте немного позже.");
      return;
    }
    setStatus("sending");
    setError("");
    const qualification = definition.qualify(answers);
    const payload = {
      submissionId: crypto.randomUUID(),
      submittedAt: new Date().toISOString(),
      partner: partner.current,
      survey: definition.key,
      company: String(answers.company).trim(),
      score: qualification.score,
      priority: qualification.priority,
      reasons: qualification.reasons.join("; "),
      answers: humanizeAnswers(definition, answers),
    };
    try {
      await fetch(SHEETS_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("error");
      setError("Не удалось сохранить ответы. Проверьте подключение и попробуйте ещё раз.");
    }
  }

  if (status === "success") {
    return (
      <main className="survey-shell success-shell">
        <section className="success-card" aria-live="polite">
          <div className="success-icon" aria-hidden="true">✓</div>
          <p className="eyebrow">Готово</p>
          <h1>Спасибо за ваши ответы!</h1>
          <p>
            Информация сохранена и поможет оценить текущие процессы и возможные
            направления их улучшения.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="survey-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <header className="survey-hero">
        <div className="hero-copy">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className="eyebrow">{definition.eyebrow}</p>
          <h1>{definition.title}</h1>
          <p className="hero-description">{definition.description}</p>
        </div>
        <div className="hero-stat" aria-label={`${definition.questions.length} коротких вопросов`}>
          <strong>{definition.questions.length}</strong>
          <span>коротких<br />вопросов</span>
        </div>
      </header>

      <div className="progress-wrap" aria-label={`Заполнено ${progress}%`}>
        <div className="progress-meta">
          <span>Заполнение</span>
          <strong>{progress}%</strong>
        </div>
        <div className="progress-track">
          <div className="progress-value" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <form className="survey-form" onSubmit={submit} noValidate>
        <input
          className="honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
          aria-hidden="true"
        />
        {definition.questions.map((question, index) => {
          const current = answers[question.id];
          const isMissing = missingQuestionId === question.id;
          return (
            <fieldset
              className={`question-card ${isMissing ? "invalid" : ""}`}
              id={`question-${question.id}`}
              key={question.id}
              aria-invalid={isMissing}
            >
              <legend>
                <span className="question-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="question-title">
                  {question.label}
                  {question.id === "company" && (
                    <span className="required-mark" aria-hidden="true"> *</span>
                  )}
                </span>
              </legend>
              {question.id === "company" && (
                <p className="required-note">Обязательное поле</p>
              )}
              {isMissing && question.id !== "company" && (
                <p className="question-error">Ответьте на этот вопрос</p>
              )}
              {question.hint && <p className="question-hint">{question.hint}</p>}
              {question.type === "text" ? (
                <input
                  className="text-input"
                  type="text"
                  value={typeof current === "string" ? current : ""}
                  onChange={(event) => setSingle(question.id, event.target.value)}
                  placeholder="Введите название"
                  autoComplete="organization"
                  required
                />
              ) : (
                <div className="options-grid">
                  {(question.options ?? []).map((item) => {
                    const checked = Array.isArray(current)
                      ? current.includes(item.value)
                      : current === item.value;
                    return (
                      <label className={`option-card ${checked ? "selected" : ""}`} key={item.value}>
                        <input
                          type={question.type === "multiple" ? "checkbox" : "radio"}
                          name={question.id}
                          value={item.value}
                          checked={checked}
                          onChange={() =>
                            question.type === "multiple"
                              ? toggleMultiple(question, item.value)
                              : setSingle(question.id, item.value)
                          }
                        />
                        <span className="control" aria-hidden="true" />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
          );
        })}

        <section className="submit-card">
          <button type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Сохраняем…" : "Отправить ответы"}
            {status !== "sending" && <span aria-hidden="true">→</span>}
          </button>
        </section>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
    </main>
  );
}
