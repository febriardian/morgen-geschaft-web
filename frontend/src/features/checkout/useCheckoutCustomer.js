import { useEffect, useRef, useState } from "react";
import { loadSavedCustomer } from "../../utils/paymentStorage.js";
import { loadCustomerAccount } from "../../services/customerAuth.js";

export function useCheckoutCustomer({ open, customer, shipping }) {
  const [saved] = useState(loadSavedCustomer);
  const [name, setName] = useState(saved.name || "");
  const [email, setEmail] = useState(saved.email || "");
  const [phone, setPhone] = useState(saved.phone || "");
  const [addressDetail, setAddressDetail] = useState(saved.address || "");
  const [accountRewards, setAccountRewards] = useState(null);
  const latest = useRef(null);
  latest.current = { customer, shipping };
  const customerUid = customer?.uid;

  // Load once per open/account change. Read the latest quote and field values
  // when the response arrives, without refetching on each keystroke.
  useEffect(() => {
    const activeCustomer = latest.current.customer;
    if (!open || !activeCustomer) {
      setAccountRewards(null);
      return undefined;
    }
    let cancelled = false;
    setEmail(activeCustomer.email || "");
    loadCustomerAccount()
      .then((account) => {
        if (cancelled) return;
        setAccountRewards(account);
        const address = account.customer?.addresses?.[0];
        if (!address) return;
        setName((current) => current || address.recipient || "");
        setPhone((current) => current || address.phone || "");
        setAddressDetail((current) => current || address.address || "");
        const currentShipping = latest.current.shipping;
        if (!currentShipping.selectedArea && address.areaId) {
          void currentShipping.selectArea({ id: address.areaId, name: address.areaName || "" });
        }
      })
      .catch(() => {
        if (!cancelled) setAccountRewards(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open, customerUid]);

  const addressDetailTrimmed = addressDetail.trim();
  const selectedAreaName = String(shipping.selectedArea?.name || "").trim();
  const fullAddress =
    selectedAreaName && addressDetailTrimmed.toLowerCase().includes(selectedAreaName.toLowerCase())
      ? addressDetailTrimmed
      : selectedAreaName
        ? `${addressDetailTrimmed}, ${selectedAreaName}`.replace(/^,\s*/, "")
        : addressDetailTrimmed;

  return {
    name,
    setName,
    email,
    setEmail,
    phone,
    setPhone,
    addressDetail,
    setAddressDetail,
    accountRewards,
    addressDetailTrimmed,
    fullAddress,
  };
}
