import { useLocale } from "../../i18n/LocaleContext.jsx";
import { formatIDR } from "../../utils/general.js";
import { ROUTINE_CATEGORIES, ROUTINE_CATEGORY_LABELS } from "./skinRoutinePreferences.js";
import { quizText } from "./skinQuizData.js";

export function SkinQuizPlanControls({
  budgetInput,
  ownedCategories,
  onBudgetChange,
  onOwnedChange,
  plan,
  loading,
}) {
  const { locale, t } = useLocale();
  const statusText = {
    owned: t("Sudah punya", "Already owned"),
    selected: t("Dipilih", "Selected"),
    budget: t("Belum masuk budget", "Outside this budget"),
    unavailable: t("Belum ada pilihan", "No available match"),
  };

  return (
    <section className="skin-routine-controls" aria-labelledby="skin-routine-title">
      <div className="skin-routine-heading">
        <h3 id="skin-routine-title">{t("Rencana belanjamu", "Your shopping plan")}</h3>
      </div>
      <div className="skin-routine-settings">
        <div>
          <label htmlFor="skin-routine-budget">
            {t("Budget tambahan", "Budget for additions")}
          </label>
          <div className="skin-routine-budget-input">
            <span aria-hidden="true">Rp</span>
            <input
              id="skin-routine-budget"
              type="text"
              inputMode="numeric"
              maxLength={15}
              placeholder={t("Tanpa batas", "No limit")}
              value={budgetInput}
              onChange={(event) => onBudgetChange(event.target.value)}
              onBlur={() => {
                if (plan.valid && plan.budget !== null) {
                  onBudgetChange(plan.budget.toLocaleString("id-ID"));
                }
              }}
              aria-invalid={!plan.valid}
              aria-describedby={`skin-routine-budget-hint${plan.valid ? "" : " skin-routine-budget-error"}`}
            />
          </div>
          <p id="skin-routine-budget-hint">
            {t("Sebelum ongkir dan kupon.", "Before shipping and coupons.")}
          </p>
          {!plan.valid && (
            <p id="skin-routine-budget-error" className="skin-routine-error" role="alert">
              {t(
                "Isi budget Rp0–Rp1 miliar, tanpa desimal.",
                "Enter Rp0–Rp1 billion, without decimals."
              )}
            </p>
          )}
          <div className="skin-routine-presets" aria-label={t("Pilihan budget", "Budget presets")}>
            <button
              type="button"
              aria-pressed={plan.valid && plan.budget === null}
              onClick={() => onBudgetChange("")}
            >
              {t("Tanpa batas", "No limit")}
            </button>
            {[50000, 100000, 150000].map((amount) => (
              <button
                key={amount}
                type="button"
                aria-pressed={plan.valid && plan.budget === amount}
                onClick={() => onBudgetChange(String(amount))}
              >
                {formatIDR(amount)}
              </button>
            ))}
          </div>
        </div>
        <fieldset>
          <legend>{t("Sudah dimiliki", "Already owned")}</legend>
          <div className="skin-routine-owned">
            {ROUTINE_CATEGORIES.map((category) => (
              <label key={category}>
                <input
                  type="checkbox"
                  checked={ownedCategories.includes(category)}
                  onChange={(event) =>
                    onOwnedChange(
                      event.target.checked
                        ? [...ownedCategories, category]
                        : ownedCategories.filter((value) => value !== category)
                    )
                  }
                />
                {quizText(ROUTINE_CATEGORY_LABELS[category], locale)}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <dl className="skin-routine-totals" aria-live="polite" aria-atomic="true" aria-busy={loading}>
        <div>
          <dt>{t("Total pilihan", "Selected total")}</dt>
          <dd data-testid="routine-total">
            {loading || !plan.valid ? "—" : formatIDR(plan.total)}
          </dd>
        </div>
        <div>
          <dt>{t("Sisa budget", "Budget remaining")}</dt>
          <dd data-testid="routine-remaining">
            {loading || !plan.valid
              ? "—"
              : plan.remaining === null
                ? "—"
                : formatIDR(plan.remaining)}
          </dd>
        </div>
      </dl>
      {plan.valid && !loading && (
        <ul className="skin-routine-coverage">
          {plan.categories.map(({ category, status, minimumPrice }) => (
            <li key={category} data-status={status}>
              <strong>{quizText(ROUTINE_CATEGORY_LABELS[category], locale)}</strong>
              <span>{statusText[status]}</span>
              {status === "budget" && (
                <small>
                  {t("Mulai", "From")} {formatIDR(minimumPrice)}
                </small>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
