import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";

export function CustomerAddressesTab({
  t,
  addresses,
  addressEditor,
  startAddAddress,
  savingAddress,
  submitAddress,
  addressForm,
  setAddressForm,
  setAddressEditor,
  setError,
  startEditAddress,
  removeAddress,
}) {
  return (
    <div>
      <div className="customer-section-heading">
        <div>
          <h3>{t("Alamat tersimpan", "Saved addresses")}</h3>
          <p>{t(`${addresses.length}/5 alamat`, `${addresses.length}/5 addresses`)}</p>
        </div>
        {addressEditor === null && addresses.length > 0 && (
          <button
            type="button"
            className="customer-primary-button"
            onClick={startAddAddress}
            disabled={addresses.length >= 5 || savingAddress}
            style={{ display: "flex", alignItems: "center", gap: 5 }}
          >
            <Plus size={14} /> {t("Tambah", "Add")}
          </button>
        )}
      </div>
      {addressEditor !== null && (
        <form className="customer-address-form" onSubmit={submitAddress}>
          <h4>
            {addressEditor === "new"
              ? t("Alamat baru", "New address")
              : t("Ubah alamat", "Edit address")}
          </h4>
          <div className="customer-address-form-grid">
            <label className="customer-field">
              <span>{t("Label alamat", "Address label")}</span>
              <input
                className="customer-input"
                value={addressForm.label}
                onChange={(event) =>
                  setAddressForm((current) => ({
                    ...current,
                    label: event.target.value,
                  }))
                }
                placeholder={t("Rumah / Kantor", "Home / Office")}
                maxLength={40}
              />
            </label>
            <label className="customer-field">
              <span>{t("Nama penerima", "Recipient name")}</span>
              <input
                className="customer-input"
                value={addressForm.recipient}
                onChange={(event) =>
                  setAddressForm((current) => ({
                    ...current,
                    recipient: event.target.value,
                  }))
                }
                autoComplete="name"
                maxLength={100}
              />
            </label>
            <label className="customer-field">
              <span>{t("Nomor WhatsApp", "WhatsApp number")}</span>
              <input
                className="customer-input"
                type="tel"
                value={addressForm.phone}
                onChange={(event) =>
                  setAddressForm((current) => ({
                    ...current,
                    phone: event.target.value.replace(/[^0-9+\-\s]/g, ""),
                  }))
                }
                placeholder="08123456789"
              />
            </label>
            <label className="customer-field">
              <span>{t("Kecamatan / kota", "District / city")}</span>
              <input
                className="customer-input"
                value={addressForm.areaName}
                onChange={(event) =>
                  setAddressForm((current) => ({
                    ...current,
                    areaName: event.target.value,
                  }))
                }
                placeholder={t("Contoh: Ungaran, Semarang", "Example: Ungaran, Semarang")}
              />
            </label>
          </div>
          <label className="customer-field">
            <span>{t("Alamat lengkap", "Full address")}</span>
            <textarea
              className="customer-input"
              rows={3}
              value={addressForm.address}
              onChange={(event) =>
                setAddressForm((current) => ({
                  ...current,
                  address: event.target.value,
                }))
              }
              placeholder={t(
                "Jalan, nomor rumah, RT/RW, dan patokan",
                "Street, house number, neighborhood, and landmark"
              )}
              maxLength={500}
              style={{ resize: "vertical" }}
            />
          </label>
          <div className="customer-form-actions">
            <button
              type="button"
              className="customer-secondary-button"
              onClick={() => {
                setAddressEditor(null);
                setError("");
              }}
            >
              {t("Batal", "Cancel")}
            </button>
            <button
              type="submit"
              className="customer-primary-button"
              disabled={savingAddress}
              style={{ width: "auto", minWidth: 110 }}
            >
              {savingAddress ? t("Menyimpan...", "Saving...") : t("Simpan alamat", "Save address")}
            </button>
          </div>
        </form>
      )}
      {addresses.length === 0 && addressEditor === null ? (
        <div className="customer-empty">
          <MapPin size={32} aria-hidden="true" />
          <strong>{t("Belum ada alamat", "No saved addresses")}</strong>
          <button type="button" className="customer-primary-button" onClick={startAddAddress}>
            <Plus size={15} />
            {t("Tambah alamat", "Add address")}
          </button>
        </div>
      ) : (
        addresses.map((address, index) => (
          <article key={`${address.address}-${index}`} className="customer-address">
            <div className="customer-address-top">
              <div>
                <h4>{address.label || t("Alamat", "Address")}</h4>
                <p>
                  <strong>{address.recipient}</strong> · {address.phone}
                  <br />
                  {address.address}
                  {address.areaName ? `, ${address.areaName}` : ""}
                </p>
              </div>
              <div className="customer-address-actions">
                <button
                  type="button"
                  className="customer-mini-button"
                  onClick={() => startEditAddress(address, index)}
                  aria-label={t("Ubah alamat", "Edit address")}
                >
                  <Pencil size={13} />
                </button>
                <button
                  type="button"
                  className="customer-mini-button danger"
                  onClick={() => removeAddress(index)}
                  disabled={savingAddress}
                  aria-label={t("Hapus alamat", "Delete address")}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
