import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { usePageMeta } from "../../hooks/usePageMeta.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import {
  buildQuizResult,
  clearSavedQuizResult,
  isQuizComplete,
  readSavedQuizResult,
  sanitizeQuizAnswers,
  saveQuizResult,
} from "./skinQuizEngine.js";
import { SKIN_QUIZ_QUESTIONS, quizText } from "./skinQuizData.js";
import { parseRoutineBudget, sanitizeRoutinePreferences } from "./skinRoutinePreferences.js";
import { buildRoutinePlan } from "./skinRoutinePlanner.js";
import { SkinQuizResult } from "./SkinQuizResult.jsx";
import "./SkinQuizPage.css";

function initialQuizState(session) {
  const sessionAnswers = sanitizeQuizAnswers(session?.answers);
  if (isQuizComplete(sessionAnswers) && parseRoutineBudget(session?.preferences?.budget).valid) {
    return {
      answers: sessionAnswers,
      consent: Boolean(session?.consent),
      hasSavedResult: Boolean(session?.hasSavedResult),
      preferences: sanitizeRoutinePreferences(session?.preferences),
    };
  }

  const saved = readSavedQuizResult();
  if (saved) {
    return {
      answers: saved.answers,
      consent: true,
      hasSavedResult: true,
      preferences: saved.preferences,
    };
  }

  return {
    answers: {},
    consent: false,
    hasSavedResult: false,
    preferences: sanitizeRoutinePreferences(),
  };
}

export default function SkinQuizPage({
  products = [],
  productsLoading = false,
  onAdd,
  onOpen,
  onBrowseCatalog,
  session,
}) {
  const { locale, t } = useLocale();
  const [initial] = useState(() => initialQuizState(session));
  const [stage, setStage] = useState(() => (isQuizComplete(initial.answers) ? "result" : "intro"));
  const [answers, setAnswers] = useState(initial.answers);
  const [consent, setConsent] = useState(initial.consent);
  const [hasSavedResult, setHasSavedResult] = useState(initial.hasSavedResult);
  const [step, setStep] = useState(0);
  const [addedProductId, setAddedProductId] = useState("");
  const [budgetInput, setBudgetInput] = useState(() =>
    initial.preferences.budget === null ? "" : String(initial.preferences.budget)
  );
  const [ownedCategories, setOwnedCategories] = useState(initial.preferences.ownedCategories);
  const preferences = useMemo(
    () => sanitizeRoutinePreferences({ budget: budgetInput, ownedCategories }),
    [budgetInput, ownedCategories]
  );
  const budgetValid = parseRoutineBudget(budgetInput).valid;

  const question = SKIN_QUIZ_QUESTIONS[step];
  const selectedAnswer = question ? answers[question.id] : "";
  const result = useMemo(
    () => buildQuizResult(answers, products, locale),
    [answers, locale, products]
  );
  const plan = useMemo(
    () =>
      buildRoutinePlan(products, result.profile, { budget: budgetInput, ownedCategories }, locale),
    [products, result.profile, budgetInput, ownedCategories, locale]
  );

  useEffect(() => {
    if (stage !== "result") return;
    if (!budgetValid) {
      clearSavedQuizResult();
      setHasSavedResult(false);
      return;
    }
    setHasSavedResult(saveQuizResult(answers, consent, undefined, preferences));
  }, [stage, answers, consent, preferences, budgetValid]);

  usePageMeta(
    t("Kuis Tipe Kulit", "Skin Type Quiz"),
    t(
      "Jawab lima pertanyaan nonmedis dan rencanakan produk tambahan sesuai budget dan stok.",
      "Answer five non-medical questions and plan additional products within your budget and available stock."
    )
  );

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    if (!addedProductId) return undefined;
    const timer = window.setTimeout(() => setAddedProductId(""), 1400);
    return () => window.clearTimeout(timer);
  }, [addedProductId]);

  const scrollContentTop = () => {
    window.requestAnimationFrame(() => {
      document.querySelector(".skin-quiz-shell")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const startQuiz = () => {
    setAnswers({});
    setStep(0);
    setStage("question");
    scrollContentTop();
  };

  const chooseAnswer = (optionId) => {
    setAnswers((current) => ({ ...current, [question.id]: optionId }));
  };

  const goNext = () => {
    if (!selectedAnswer) return;

    if (step < SKIN_QUIZ_QUESTIONS.length - 1) {
      setStep((current) => current + 1);
      scrollContentTop();
      return;
    }

    setStage("result");
    scrollContentTop();
  };

  const goBack = () => {
    if (step > 0) {
      setStep((current) => current - 1);
      scrollContentTop();
      return;
    }
    setStage("intro");
    scrollContentTop();
  };

  const restartQuiz = () => {
    clearSavedQuizResult();
    setAnswers({});
    setConsent(false);
    setHasSavedResult(false);
    setBudgetInput("");
    setOwnedCategories([]);
    setStep(0);
    setStage("intro");
    scrollContentTop();
  };

  const removeSavedResult = () => {
    clearSavedQuizResult();
    setConsent(false);
    setHasSavedResult(false);
  };

  const openRecommendation = (product) => {
    onOpen?.(product, {
      answers,
      consent,
      hasSavedResult,
      preferences,
    });
  };

  const addRecommendation = (product) => {
    if (typeof onAdd !== "function") return;
    onAdd(product);
    setAddedProductId(product.id);
  };

  return (
    <main className="skin-quiz-page">
      <div className="skin-quiz-shell">
        <header className="skin-quiz-heading">
          <div>
            <h1>{t("Kuis Tipe Kulit", "Skin Type Quiz")}</h1>
            {stage === "intro" && (
              <p>
                {t(
                  "Jawab 5 Pertanyaan. Atur Budget Dan Pilihanmu.",
                  "Answer 5 Questions. Set Your Budget And Picks."
                )}
              </p>
            )}
          </div>
          {stage === "intro" && (
            <span>
              <Clock3 size={15} aria-hidden="true" />
              {t("Sekitar 2 Menit", "About 2 Minutes")}
            </span>
          )}
        </header>
        {stage === "intro" && (
          <div className="skin-quiz-intro-grid">
            <div className="skin-quiz-product-preview" aria-hidden="true">
              {[
                ["6", t("Pembersih", "Cleanser")],
                ["55", t("Serum", "Serum")],
                ["80", t("Sunscreen", "Sunscreen")],
              ].map(([photo, label], index) => (
                <figure key={photo}>
                  <img src={"/hero/product-" + photo + "-640.webp"} alt="" decoding="async" />
                  <figcaption>
                    <span>0{index + 1}</span>
                    {label}
                  </figcaption>
                </figure>
              ))}
            </div>

            <section
              className="skin-quiz-panel skin-quiz-start-panel"
              aria-labelledby="skin-quiz-start-title"
            >
              <h2 id="skin-quiz-start-title">{t("Siap Mulai?", "Ready To Start?")}</h2>
              <p>
                {t(
                  "Pilih Jawaban Yang Sesuai Dengan Kondisi Kulitmu Sehari-hari.",
                  "Choose Answers That Match Your Skin Day To Day."
                )}
              </p>

              <label className="skin-quiz-consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => {
                    const nextConsent = event.target.checked;
                    setConsent(nextConsent);
                    if (!nextConsent) {
                      clearSavedQuizResult();
                      setHasSavedResult(false);
                    }
                  }}
                />
                <span>
                  <strong>
                    {t(
                      "Simpan Jawaban Dan Rencana Di Perangkat Ini",
                      "Save Answers And Plan On This Device"
                    )}
                  </strong>
                  <small>
                    {t("Opsional. Bisa Dihapus Kapan Saja.", "Optional. Delete Them At Any Time.")}
                  </small>
                </span>
              </label>

              <button
                type="button"
                className="skin-quiz-primary premium-primary-btn"
                onClick={startQuiz}
              >
                {t("Mulai kuis", "Start quiz")}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </section>
          </div>
        )}

        {stage === "question" && question && (
          <section
            className="skin-quiz-panel skin-quiz-question-card"
            aria-labelledby={`skin-quiz-question-${question.id}`}
          >
            <div className="skin-quiz-progress-head">
              <strong>{t("PROGRES KUIS", "QUIZ PROGRESS")}</strong>
              <span>
                {t(
                  `Pertanyaan ${step + 1} dari ${SKIN_QUIZ_QUESTIONS.length}`,
                  `Question ${step + 1} of ${SKIN_QUIZ_QUESTIONS.length}`
                )}
              </span>
            </div>
            <div
              className="skin-quiz-progress-track"
              role="progressbar"
              aria-label={t("Progres kuis", "Quiz progress")}
              aria-valuemin="1"
              aria-valuemax={SKIN_QUIZ_QUESTIONS.length}
              aria-valuenow={step + 1}
            >
              <span style={{ width: `${((step + 1) / SKIN_QUIZ_QUESTIONS.length) * 100}%` }} />
            </div>

            <fieldset>
              <span className="skin-quiz-question-eyebrow">
                {t("PILIH SATU JAWABAN", "CHOOSE ONE ANSWER")}
              </span>
              <legend id={`skin-quiz-question-${question.id}`}>
                {quizText(question.title, locale)}
              </legend>
              <p className="skin-quiz-question-helper">{quizText(question.helper, locale)}</p>

              <div className="skin-quiz-options" role="radiogroup">
                {question.options.map((option) => {
                  const selected = selectedAnswer === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`skin-quiz-option${selected ? " is-selected" : ""}`}
                      onClick={() => chooseAnswer(option.id)}
                    >
                      <span className="skin-quiz-option-marker" aria-hidden="true">
                        <Check size={12} />
                      </span>
                      <span>{quizText(option.label, locale)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="skin-quiz-question-actions">
              <button type="button" className="skin-quiz-secondary" onClick={goBack}>
                <ChevronLeft size={15} aria-hidden="true" />
                {t("Kembali", "Back")}
              </button>
              <button
                type="button"
                className="skin-quiz-primary premium-primary-btn"
                disabled={!selectedAnswer}
                onClick={goNext}
              >
                {step === SKIN_QUIZ_QUESTIONS.length - 1
                  ? t("Lihat hasil", "See result")
                  : t("Lanjut", "Continue")}
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {stage === "result" && (
          <SkinQuizResult
            result={result}
            plan={plan}
            budgetInput={budgetInput}
            ownedCategories={ownedCategories}
            onBudgetChange={setBudgetInput}
            onOwnedChange={setOwnedCategories}
            productsLoading={productsLoading}
            addedProductId={addedProductId}
            onOpen={openRecommendation}
            onAdd={addRecommendation}
            canAdd={typeof onAdd === "function"}
            hasSavedResult={hasSavedResult}
            onRemoveSaved={removeSavedResult}
            onRestart={restartQuiz}
            onBrowseCatalog={onBrowseCatalog}
          />
        )}
      </div>
    </main>
  );
}
