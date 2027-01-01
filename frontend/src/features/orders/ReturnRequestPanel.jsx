import { ReturnRequestStatus } from "./ReturnRequestStatus.jsx";
import { ReturnRequestForm } from "./ReturnRequestForm.jsx";

import "./ReturnRequestPanel.css";
import { useEffect, useMemo, useState } from "react";

import { API_BASE } from "../../config/constants.js";
import { getOrderAccessToken } from "../../utils/paymentStorage.js";

import { customerAuthorizationHeader } from "../../services/customerAuth.js";
import { getReturnStatusMeta } from "./returnUtils.js";

function ReturnRequestPanel({ order, phone, onRefresh, products = [] }) {
  const customerAccessToken = getOrderAccessToken(order?.id);
  const locale = order?.locale === "en" ? "en" : "id";
  const t = (id, en) => (locale === "en" ? en : id);
  const request = order?.returnRequest || null;
  const eligibility = order?.returnEligibility || null;
  const [showForm, setShowForm] = useState(false);
  const [selectedItems, setSelectedItems] = useState({});
  const [issueType, setIssueType] = useState("damaged_or_leaking");
  const [description, setDescription] = useState("");
  const [requestedResolution, setRequestedResolution] = useState("replacement");
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState("");
  const [reply, setReply] = useState("");
  const [replyFiles, setReplyFiles] = useState([]);
  const [replying, setReplying] = useState(false);
  const [shippingCourier, setShippingCourier] = useState("");
  const [shippingTracking, setShippingTracking] = useState("");
  const [savingShipment, setSavingShipment] = useState(false);

  useEffect(() => {
    setShowForm(false);
    setSelectedItems({});
    setIssueType("damaged_or_leaking");
    setDescription("");
    setRequestedResolution("replacement");
    setEvidenceFiles([]);
    setPolicyAccepted(false);
    setFeedback("");
    setSuccess("");
    setReply("");
    setReplyFiles([]);
    setShippingCourier("");
    setShippingTracking("");
  }, [order?.id]);

  const selectedPayload = useMemo(
    () =>
      Object.entries(selectedItems).map(([id, qty]) => ({
        id,
        qty: Number(qty),
      })),
    [selectedItems]
  );
  const requestMeta = getReturnStatusMeta(request?.status, locale);
  const maxReplyFiles = Math.max(0, Math.min(3, 9 - Number(request?.evidence?.length || 0)));

  const chooseItem = (item, checked) => {
    setSelectedItems((current) => {
      const next = { ...current };
      if (checked) next[item.id] = 1;
      else delete next[item.id];
      return next;
    });
  };

  const updateItemQuantity = (itemId, quantity) => {
    setSelectedItems((current) => ({
      ...current,
      [itemId]: Number(quantity),
    }));
  };

  const submitRequest = async () => {
    setFeedback("");
    setSuccess("");
    if (selectedPayload.length === 0) {
      setFeedback(t("Pilih minimal satu produk.", "Select at least one item."));
      return;
    }
    if (description.trim().length < 20) {
      setFeedback(
        t("Jelaskan masalah minimal 20 karakter.", "Describe the issue in at least 20 characters.")
      );
      return;
    }
    if (evidenceFiles.length < 1) {
      setFeedback(t("Unggah minimal satu foto bukti.", "Upload at least one evidence photo."));
      return;
    }
    if (!policyAccepted) {
      setFeedback(
        t("Centang persetujuan kebijakan sebelum mengirim.", "Accept the policy before submitting.")
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("orderId", order.id);
      formData.append("phone", phone);
      formData.append("locale", locale);
      formData.append("issueType", issueType);
      formData.append("description", description.trim());
      formData.append("requestedResolution", requestedResolution);
      formData.append("selectedItems", JSON.stringify(selectedPayload));
      formData.append("policyAccepted", "true");
      evidenceFiles.forEach((file) => formData.append("evidence", file));

      const accountHeaders = await customerAuthorizationHeader().catch(() => ({}));
      const response = await fetch(`${API_BASE}/api/returns`, {
        method: "POST",
        headers: {
          ...(customerAccessToken ? { "X-Customer-Access-Token": customerAccessToken } : {}),
          ...accountHeaders,
        },
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          locale === "en"
            ? "The claim could not be submitted. Check the form and try again."
            : data.error || "Pengajuan tidak dapat dikirim."
        );
      }

      setSuccess(
        t("Pengajuan berhasil dikirim dan akan ditinjau.", "Your claim was submitted for review.")
      );
      setShowForm(false);
      await onRefresh?.();
    } catch (error) {
      setFeedback(error.message || t("Gagal mengirim pengajuan.", "Submission failed."));
    } finally {
      setSubmitting(false);
    }
  };

  const submitReply = async () => {
    setFeedback("");
    setSuccess("");
    if (!reply.trim() && replyFiles.length === 0) {
      setFeedback(t("Isi jawaban atau tambahkan bukti.", "Enter a response or add evidence."));
      return;
    }
    setReplying(true);
    try {
      const formData = new FormData();
      formData.append("phone", phone);
      formData.append("message", reply.trim());
      replyFiles.forEach((file) => formData.append("evidence", file));
      const accountHeaders = await customerAuthorizationHeader().catch(() => ({}));
      const response = await fetch(
        `${API_BASE}/api/returns/${encodeURIComponent(order.id)}/response`,
        {
          method: "POST",
          headers: {
            ...(customerAccessToken ? { "X-Customer-Access-Token": customerAccessToken } : {}),
            ...accountHeaders,
          },
          body: formData,
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          locale === "en"
            ? "Your response could not be sent."
            : data.error || "Jawaban tidak dapat dikirim."
        );
      }
      setReply("");
      setReplyFiles([]);
      setSuccess(t("Jawaban tambahan berhasil dikirim.", "Your additional response was sent."));
      await onRefresh?.();
    } catch (error) {
      setFeedback(error.message || t("Gagal mengirim jawaban.", "Response failed."));
    } finally {
      setReplying(false);
    }
  };

  const submitShipment = async () => {
    setFeedback("");
    setSuccess("");
    if (shippingCourier.trim().length < 2 || shippingTracking.trim().length < 4) {
      setFeedback(
        t("Isi nama kurir dan nomor resi retur.", "Enter the courier and return tracking number.")
      );
      return;
    }
    setSavingShipment(true);
    try {
      const accountHeaders = await customerAuthorizationHeader().catch(() => ({}));
      const response = await fetch(
        `${API_BASE}/api/returns/${encodeURIComponent(order.id)}/shipment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(customerAccessToken ? { "X-Customer-Access-Token": customerAccessToken } : {}),
            ...accountHeaders,
          },
          body: JSON.stringify({
            phone,
            courier: shippingCourier.trim(),
            trackingNumber: shippingTracking.trim(),
          }),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          locale === "en"
            ? "Return-shipment details could not be saved."
            : data.error || "Data pengiriman retur tidak dapat disimpan."
        );
      }
      setSuccess(
        t("Data pengiriman retur berhasil disimpan.", "Return-shipment details were saved.")
      );
      await onRefresh?.();
    } catch (error) {
      setFeedback(error.message || t("Gagal menyimpan resi.", "Could not save tracking."));
    } finally {
      setSavingShipment(false);
    }
  };

  if (!request && order?.status !== "delivered") return null;

  if (!request) {
    return (
      <ReturnRequestForm
        t={t}
        eligibility={eligibility}
        locale={locale}
        setFeedback={setFeedback}
        setShowForm={setShowForm}
        showForm={showForm}
        order={order}
        selectedItems={selectedItems}
        products={products}
        chooseItem={chooseItem}
        updateItemQuantity={updateItemQuantity}
        issueType={issueType}
        setIssueType={setIssueType}
        description={description}
        setDescription={setDescription}
        requestedResolution={requestedResolution}
        setRequestedResolution={setRequestedResolution}
        setEvidenceFiles={setEvidenceFiles}
        evidenceFiles={evidenceFiles}
        policyAccepted={policyAccepted}
        setPolicyAccepted={setPolicyAccepted}
        feedback={feedback}
        success={success}
        submitting={submitting}
        submitRequest={submitRequest}
      />
    );
  }

  return (
    <ReturnRequestStatus
      request={request}
      t={t}
      requestMeta={requestMeta}
      locale={locale}
      reply={reply}
      setReply={setReply}
      maxReplyFiles={maxReplyFiles}
      setReplyFiles={setReplyFiles}
      setFeedback={setFeedback}
      replyFiles={replyFiles}
      submitReply={submitReply}
      replying={replying}
      order={order}
      shippingCourier={shippingCourier}
      setShippingCourier={setShippingCourier}
      shippingTracking={shippingTracking}
      setShippingTracking={setShippingTracking}
      submitShipment={submitShipment}
      savingShipment={savingShipment}
      feedback={feedback}
      success={success}
    />
  );
}

export { ReturnRequestPanel };
