export function CheckoutContactFields({
  contact,
  nameValid,
  phoneValid,
  customer,
  emailValid,
  text,
  firstFieldRef,
}) {
  const { name, setName, email, setEmail, phone, setPhone } = contact;
  return (
    <div className="checkout-contact-grid">
      <label className="checkout-field" htmlFor="checkout-name">
        <span>{text("Nama Penerima", "Recipient Name")}</span>
        <input
          ref={firstFieldRef}
          id="checkout-name"
          aria-label={text("Nama penerima", "Recipient name")}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={text("Nama Lengkap", "Full Name")}
          autoComplete="shipping name"
          required
          aria-invalid={Boolean(name && !nameValid)}
          aria-describedby={name && !nameValid ? "checkout-name-error" : undefined}
        />
        {name && !nameValid && (
          <small id="checkout-name-error" className="checkout-field-error">
            {text("Nama minimal 2 karakter.", "Use at least 2 characters.")}
          </small>
        )}
      </label>
      <label className="checkout-field" htmlFor="checkout-phone">
        <span>WhatsApp</span>
        <input
          id="checkout-phone"
          aria-label={text("Nomor HP atau WhatsApp", "Phone or WhatsApp number")}
          value={phone}
          onChange={(event) => setPhone(event.target.value.replace(/[^0-9+\-\s]/g, ""))}
          placeholder="08xxxxxxxxxx"
          type="tel"
          inputMode="tel"
          autoComplete="shipping tel"
          required
          aria-invalid={Boolean(phone && !phoneValid)}
          aria-describedby={phone && !phoneValid ? "checkout-phone-error" : undefined}
        />
        {phone && !phoneValid && (
          <small id="checkout-phone-error" className="checkout-field-error">
            {text("Format: 08xxxxxxxxxx (10-15 digit).", "Use 08xxxxxxxxxx (10-15 digits).")}
          </small>
        )}
      </label>
      <label className="checkout-field checkout-field-full" htmlFor="checkout-email">
        <span>
          Email <em>{text("Opsional, Untuk Struk", "Optional, For Your Receipt")}</em>
        </span>
        <input
          id="checkout-email"
          aria-label={text("Email (opsional, untuk struk)", "Email (optional, for receipt)")}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          disabled={Boolean(customer)}
          aria-invalid={Boolean(email && !emailValid)}
          aria-describedby={email && !emailValid ? "checkout-email-error" : undefined}
        />
        {email && !emailValid && (
          <small id="checkout-email-error" className="checkout-field-error">
            {text("Format email tidak valid.", "Enter a valid email address.")}
          </small>
        )}
      </label>
    </div>
  );
}
