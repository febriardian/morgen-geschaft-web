import { useState } from "react";
import { Star } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext.jsx";

export function StarRating({ value, onChange }) {
  const { t } = useLocale();
  const [hovered, setHovered] = useState(0);
  if (!onChange)
    return (
      <span
        className="customer-review-stars"
        role="img"
        aria-label={t(`${value || 0} dari 5 bintang`, `${value || 0} out of 5 stars`)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            fill={value >= star ? "currentColor" : "none"}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        ))}
      </span>
    );
  return (
    <div className="customer-review-rating-input" role="group" aria-label={t("Rating", "Rating")}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange && onChange(star)}
          onMouseEnter={() => onChange && setHovered(star)}
          onMouseLeave={() => onChange && setHovered(0)}
          aria-label={onChange ? t(`Beri ${star} bintang`, `Give ${star} stars`) : undefined}
          aria-pressed={value === star}
          tabIndex={onChange ? 0 : -1}
          style={{
            background: "none",
            border: "none",
            cursor: onChange ? "pointer" : "default",
            padding: "0",
          }}
        >
          <Star
            size={26}
            fill={(hovered || value) >= star ? "#C97B5E" : "none"}
            color={(hovered || value) >= star ? "#C97B5E" : "#C9C2AD"}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}
