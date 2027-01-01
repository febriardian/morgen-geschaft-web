import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, MapPin, Search, UserRound, X } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { CheckoutContactFields } from "./CheckoutContactFields.jsx";
import { CheckoutShippingOptions } from "./CheckoutShippingOptions.jsx";

export function CheckoutShippingStep({
  contact,
  shipping,
  customer,
  setStep,
  onClose,
  pageMode = false,
}) {
  const { locale } = useLocale();
  const text = (id, en) => (locale === "en" ? en : id);
  const firstFieldRef = useRef(null);
  const [areaOpen, setAreaOpen] = useState(false);
  const [activeArea, setActiveArea] = useState(0);
  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  const { name, email, phone, addressDetail, setAddressDetail } = contact;
  const {
    areaSearch,
    areaResults,
    selectedArea,
    areaLoading,
    selectedShipping,
    shippingFree,
    searchArea,
    selectArea,
  } = shipping;
  const phoneClean = phone.replace(/[^0-9+]/g, "");
  const phoneValid = /^(\+62|62|08)\d{8,12}$/.test(phoneClean);
  const emailValid = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const nameValid = name.trim().length >= 2;
  const addressDetailValid = addressDetail.trim().length >= 10;
  const shippingReady = shippingFree || selectedShipping;
  const canProceed =
    nameValid && phoneValid && emailValid && selectedArea && addressDetailValid && shippingReady;
  const showAreas = areaOpen && !selectedArea && areaResults.length > 0;
  const activeAreaIndex = Math.min(activeArea, areaResults.length - 1);

  const chooseArea = (area) => {
    setAreaOpen(false);
    void selectArea(area);
  };

  return (
    <form
      className="checkout-shipping-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (canProceed) setStep(2);
      }}
    >
      {!pageMode && (
        <header className="checkout-shipping-header">
          <div>
            <h2 id="checkout-dialog-title">{text("Data pengiriman", "Shipping details")}</h2>
            <p className="checkout-step-indicator">
              <span aria-current="step">{text("Pengiriman", "Shipping")}</span>
              <ChevronRight size={13} aria-hidden="true" />
              <span>{text("Pembayaran", "Payment")}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="checkout-close"
            aria-label={text("Tutup Pemesanan", "Close Checkout")}
          >
            <X size={18} />
          </button>
        </header>
      )}

      <div className="checkout-shipping-body">
        <fieldset className="checkout-fieldset">
          <legend>
            <UserRound size={16} aria-hidden="true" />
            {text("Penerima", "Recipient")}
          </legend>
          <CheckoutContactFields
            contact={contact}
            customer={customer}
            nameValid={nameValid}
            phoneValid={phoneValid}
            emailValid={emailValid}
            text={text}
            firstFieldRef={firstFieldRef}
          />
        </fieldset>

        <fieldset className="checkout-fieldset">
          <legend>
            <MapPin size={16} aria-hidden="true" />
            {text("Alamat", "Address")}
          </legend>
          <div className="checkout-area-search">
            <label className="checkout-field" htmlFor="checkout-area">
              <span>{text("Kecamatan / Kota", "District / City")}</span>
              <span className={"checkout-area-control" + (selectedArea ? " is-selected" : "")}>
                <Search size={17} aria-hidden="true" />
                <input
                  id="checkout-area"
                  role="combobox"
                  aria-label={text(
                    "Cari kecamatan atau kota tujuan",
                    "Search destination district or city"
                  )}
                  aria-autocomplete="list"
                  aria-expanded={showAreas}
                  aria-controls={showAreas ? "checkout-area-results" : undefined}
                  aria-activedescendant={showAreas ? "checkout-area-" + activeAreaIndex : undefined}
                  aria-busy={areaLoading}
                  value={areaSearch}
                  autoComplete="off"
                  placeholder={text("Cari Kecamatan Atau Kota", "Search District Or City")}
                  onFocus={() => setAreaOpen(true)}
                  onBlur={() => setAreaOpen(false)}
                  onChange={(event) => {
                    setAreaOpen(true);
                    setActiveArea(0);
                    searchArea(event.target.value);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && areaOpen) {
                      event.preventDefault();
                      event.stopPropagation();
                      setAreaOpen(false);
                    }
                    if (!showAreas) return;
                    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                      event.preventDefault();
                      setActiveArea(
                        (current) =>
                          (current + (event.key === "ArrowDown" ? 1 : -1) + areaResults.length) %
                          areaResults.length
                      );
                    }
                    if (event.key === "Enter") {
                      event.preventDefault();
                      chooseArea(areaResults[activeAreaIndex]);
                    }
                  }}
                />
                {selectedArea && (
                  <Check size={17} className="checkout-area-check" aria-hidden="true" />
                )}
              </span>
            </label>
            {areaLoading && (
              <p role="status" className="checkout-field-hint">
                {text("Mencari Wilayah...", "Searching Areas...")}
              </p>
            )}
            {showAreas && (
              <div
                id="checkout-area-results"
                role="listbox"
                aria-label={text("Wilayah Tujuan", "Destination Areas")}
                className="checkout-dropdown checkout-area-results"
              >
                {areaResults.map((area, index) => (
                  <button
                    type="button"
                    role="option"
                    id={"checkout-area-" + index}
                    key={area.id}
                    tabIndex={-1}
                    aria-selected={index === activeAreaIndex}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveArea(index)}
                    onClick={() => chooseArea(area)}
                  >
                    <MapPin size={15} aria-hidden="true" />
                    <span>{area.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <label className="checkout-field" htmlFor="checkout-address">
            <span>{text("Alamat Lengkap", "Full Address")}</span>
            <textarea
              id="checkout-address"
              aria-label={text("Alamat lengkap", "Full address")}
              value={addressDetail}
              onChange={(event) => setAddressDetail(event.target.value)}
              placeholder={text(
                "Jalan, Nomor Rumah, RT/RW, Patokan",
                "Street, House Number, Landmark"
              )}
              autoComplete="shipping street-address"
              required
              rows={3}
              aria-invalid={Boolean(addressDetail && !addressDetailValid)}
              aria-describedby={
                addressDetail && !addressDetailValid ? "checkout-address-error" : undefined
              }
            />
            {addressDetail && !addressDetailValid && (
              <small id="checkout-address-error" className="checkout-field-error">
                {text(
                  "Alamat Terlalu Pendek. Lengkapi Nama Jalan Dan Nomor Rumah.",
                  "Address Too Short. Add The Street And House Number."
                )}
              </small>
            )}
          </label>
        </fieldset>
        <div className="checkout-couriers">
          <CheckoutShippingOptions shipping={shipping} />
        </div>
      </div>

      <footer className="checkout-shipping-footer">
        <button type="button" onClick={() => setStep(0)} className="checkout-shipping-back">
          <ChevronLeft size={16} aria-hidden="true" />
          {text("Kembali", "Back")}
        </button>
        <button type="submit" disabled={!canProceed} className="checkout-shipping-next">
          {text("Lanjut ke pembayaran", "Continue to payment")}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </footer>
    </form>
  );
}
