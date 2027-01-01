import { formatReturnDate, fileValidation } from "./returnRequestHelpers.js";
import { Clock3, ImagePlus, ShieldCheck } from "lucide-react";
import { formatIDR, resolveProductImage } from "../../utils/general.js";
import { RETURN_ISSUE_OPTIONS, RETURN_RESOLUTION_OPTIONS } from "./returnUtils.js";

export function ReturnRequestForm({
  t,
  eligibility,
  locale,
  setFeedback,
  setShowForm,
  showForm,
  order,
  selectedItems,
  products,
  chooseItem,
  updateItemQuantity,
  issueType,
  setIssueType,
  description,
  setDescription,
  requestedResolution,
  setRequestedResolution,
  setEvidenceFiles,
  evidenceFiles,
  policyAccepted,
  setPolicyAccepted,
  feedback,
  success,
  submitting,
  submitRequest,
}) {
  return (
    <section className="customer-return-panel">
      <div className="customer-return-intro">
        <div className="customer-return-title">
          <span className="customer-return-icon">
            <ShieldCheck size={18} />
          </span>
          <div>
            <h3>{t("Ada masalah dengan pesanan?", "Problem with your order?")}</h3>
            <p>
              {eligibility?.eligible
                ? t(
                    `Ajukan komplain sebelum ${formatReturnDate(eligibility.deadline, locale)}. Barang jangan dikirim balik sebelum disetujui admin.`,
                    `Submit a claim before ${formatReturnDate(eligibility.deadline, locale)}. Do not send anything back before admin approval.`
                  )
                : t("Masa pengajuan komplain sudah berakhir.", "The claim window has ended.")}
            </p>
          </div>
        </div>
        {eligibility?.eligible && (
          <button
            type="button"
            className="customer-return-primary"
            onClick={() => {
              setFeedback("");
              setShowForm((current) => !current);
            }}
          >
            {showForm ? t("Tutup formulir", "Close form") : t("Ajukan komplain", "Submit a claim")}
          </button>
        )}
      </div>

      {!eligibility?.eligible && (
        <div className="customer-return-expired">
          <Clock3 size={15} />
          <span>
            {t(
              "Komplain melalui sistem tersedia maksimal 3×24 jam setelah pesanan diterima. Untuk bantuan lain, hubungi admin.",
              "System claims are available for up to 72 hours after delivery. Contact admin for other assistance."
            )}
          </span>
        </div>
      )}

      {showForm && eligibility?.eligible && (
        <div className="customer-return-form">
          <div className="customer-return-form-head">
            <div>
              <h4>{t("Formulir komplain", "Claim form")}</h4>
              <p>
                {t(
                  "Isi semua data dengan benar agar pemeriksaan lebih cepat.",
                  "Provide complete details to help the review."
                )}
              </p>
            </div>
            <button type="button" onClick={() => setShowForm(false)}>
              {t("Batal", "Cancel")}
            </button>
          </div>

          <div className="customer-return-block">
            <h4>{t("1. Pilih produk bermasalah", "1. Select affected items")}</h4>
            <div className="customer-return-items">
              {(order.items || []).map((item, index) => {
                const itemId = String(item.id || `item-${index}`);
                const checked = selectedItems[itemId] !== undefined;
                const latestProduct = products.find(
                  (product) => String(product.id) === String(item.id)
                );
                const image = resolveProductImage(
                  latestProduct?.image ||
                    latestProduct?.images?.[0] ||
                    item.image ||
                    item.images?.[0] ||
                    ""
                );
                const safeItem = { ...item, id: itemId };
                return (
                  <label
                    key={itemId}
                    className={`customer-return-item ${checked ? "selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => chooseItem(safeItem, event.target.checked)}
                    />
                    {image ? (
                      <img src={image} alt="" loading="lazy" />
                    ) : (
                      <span className="customer-return-item-placeholder" />
                    )}
                    <span className="customer-return-item-copy">
                      <b>{item.name}</b>
                      <small>
                        {item.qty} × {formatIDR(Number(item.price || 0))}
                      </small>
                    </span>
                    {checked && (
                      <select
                        aria-label={t(`Jumlah ${item.name}`, `${item.name} quantity`)}
                        value={selectedItems[itemId]}
                        onChange={(event) => updateItemQuantity(itemId, event.target.value)}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {Array.from(
                          { length: Math.max(1, Number(item.qty || 1)) },
                          (_, quantityIndex) => quantityIndex + 1
                        ).map((quantity) => (
                          <option key={quantity} value={quantity}>
                            {t("Jumlah", "Qty")} {quantity}
                          </option>
                        ))}
                      </select>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="customer-return-fields">
            <div className="customer-return-field">
              <label htmlFor={`return-issue-${order.id}`}>
                {t("2. Jenis masalah", "2. Issue type")}
              </label>
              <select
                id={`return-issue-${order.id}`}
                value={issueType}
                onChange={(event) => setIssueType(event.target.value)}
              >
                {RETURN_ISSUE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {locale === "en" ? option.en : option.id}
                  </option>
                ))}
              </select>
            </div>
            <div className="customer-return-field full">
              <label htmlFor={`return-description-${order.id}`}>
                {t("3. Jelaskan masalah", "3. Describe the problem")}
              </label>
              <textarea
                id={`return-description-${order.id}`}
                value={description}
                maxLength={1500}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={t(
                  "Contoh: tutup botol pecah saat paket dibuka dan isi produk bocor...",
                  "Example: the bottle cap was broken when the parcel was opened..."
                )}
              />
              <small>{description.length}/1500</small>
            </div>
          </div>

          <div className="customer-return-block">
            <h4>{t("4. Solusi yang diharapkan", "4. Preferred resolution")}</h4>
            <div className="customer-return-resolution-grid">
              {RETURN_RESOLUTION_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={`customer-return-resolution ${requestedResolution === option.value ? "active" : ""}`}
                >
                  <input
                    type="radio"
                    name={`return-resolution-${order.id}`}
                    value={option.value}
                    checked={requestedResolution === option.value}
                    onChange={() => setRequestedResolution(option.value)}
                  />
                  <span>{locale === "en" ? option.en : option.id}</span>
                </label>
              ))}
            </div>
            <p>
              {t(
                "Pilihan ini adalah permintaan awal. Keputusan akhir mengikuti hasil pemeriksaan admin.",
                "This is your preference. The final outcome depends on admin review."
              )}
            </p>
          </div>

          <div className="customer-return-block">
            <h4>{t("5. Foto bukti", "5. Evidence photos")}</h4>
            <p>
              {t(
                "Unggah 1–3 foto produk, kemasan, atau bagian yang bermasalah. Maksimal 2 MB per foto.",
                "Upload 1–3 photos of the product, packaging, or issue. Maximum 2 MB each."
              )}
            </p>
            <div className="customer-return-file-box">
              <label className="customer-return-file-trigger">
                <ImagePlus size={14} />
                {t("Pilih foto", "Choose photos")}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(event) => {
                    const result = fileValidation(event.target.files);
                    setEvidenceFiles(result.files);
                    setFeedback(result.error);
                  }}
                />
              </label>
              {evidenceFiles.length > 0 && (
                <ul className="customer-return-file-list">
                  {evidenceFiles.map((file) => (
                    <li key={`${file.name}-${file.size}`}>
                      {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <label className="customer-return-policy">
            <input
              type="checkbox"
              checked={policyAccepted}
              onChange={(event) => setPolicyAccepted(event.target.checked)}
            />
            <span>
              {t(
                "Data yang saya isi benar. Saya memahami produk tidak boleh dikirim balik sebelum ada persetujuan admin, dan retur tidak berlaku karena berubah pikiran atau salah memilih.",
                "The information is accurate. I understand that no item may be returned before admin approval, and returns are not available for change of mind or choosing the wrong product."
              )}
            </span>
          </label>

          {feedback && <p className="customer-return-feedback">{feedback}</p>}
          {success && <p className="customer-return-feedback success">{success}</p>}

          <div className="customer-return-actions">
            <button
              type="button"
              className="customer-return-secondary"
              onClick={() => setShowForm(false)}
              disabled={submitting}
            >
              {t("Batal", "Cancel")}
            </button>
            <button
              type="button"
              className="customer-return-primary"
              onClick={submitRequest}
              disabled={submitting}
            >
              {submitting
                ? t("Mengirim...", "Submitting...")
                : t("Kirim pengajuan", "Submit claim")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
