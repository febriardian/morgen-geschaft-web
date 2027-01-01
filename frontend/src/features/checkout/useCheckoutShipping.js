import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch, readJsonResponse } from "../../services/apiClient.js";

export function useCheckoutShipping({ cart, open }) {
  const [areaSearch, setAreaSearch] = useState("");
  const [areaResults, setAreaResults] = useState([]);
  const [selectedArea, setSelectedArea] = useState(null);
  const [areaLoading, setAreaLoading] = useState(false);
  const [shippingOptions, setShippingOptions] = useState([]);
  const [selectedShipping, setSelectedShipping] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingFree, setShippingFree] = useState(false);
  const [shippingMessage, setShippingMessage] = useState("");
  const [freeShippingQuoteToken, setFreeShippingQuoteToken] = useState("");
  const areaTimeout = useRef(null);
  const requestVersions = useRef({ areas: 0, rates: 0 });

  const cancelPendingRequests = useCallback(() => {
    clearTimeout(areaTimeout.current);
    requestVersions.current.areas += 1;
    requestVersions.current.rates += 1;
  }, []);

  useEffect(() => {
    if (!open) cancelPendingRequests();
    return cancelPendingRequests;
  }, [open, cancelPendingRequests]);

  const clearQuote = useCallback(() => {
    setShippingOptions([]);
    setSelectedShipping(null);
    setShippingFree(false);
    setShippingMessage("");
    setFreeShippingQuoteToken("");
  }, []);

  const resetShipping = useCallback(() => {
    cancelPendingRequests();
    setAreaSearch("");
    setAreaResults([]);
    setSelectedArea(null);
    setAreaLoading(false);
    setShippingLoading(false);
    clearQuote();
  }, [cancelPendingRequests, clearQuote]);

  const searchArea = useCallback(
    (input) => {
      cancelPendingRequests();
      const version = requestVersions.current.areas;
      setAreaSearch(input);
      setSelectedArea(null);
      setAreaResults([]);
      setAreaLoading(false);
      setShippingLoading(false);
      clearQuote();
      if (input.trim().length < 3) return;

      areaTimeout.current = setTimeout(async () => {
        setAreaLoading(true);
        try {
          const response = await apiFetch(
            `/api/shipping/areas?input=${encodeURIComponent(input.trim())}`
          );
          const data = await readJsonResponse(response);
          if (version === requestVersions.current.areas) setAreaResults(data.areas || []);
        } catch {
          if (version === requestVersions.current.areas) setAreaResults([]);
        } finally {
          if (version === requestVersions.current.areas) setAreaLoading(false);
        }
      }, 400);
    },
    [cancelPendingRequests, clearQuote]
  );

  const selectArea = useCallback(
    async (area) => {
      cancelPendingRequests();
      const version = requestVersions.current.rates;
      setSelectedArea(area);
      setAreaSearch(area.name);
      setAreaResults([]);
      setAreaLoading(false);
      setShippingLoading(true);
      clearQuote();
      try {
        const response = await apiFetch("/api/shipping/rates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destinationAreaId: area.id,
            destinationAreaName: area.name,
            items: cart.map((item) => ({ id: item.id, qty: item.qty })),
          }),
        });
        const data = await readJsonResponse(response);
        if (version !== requestVersions.current.rates) return;
        if (!response.ok) throw new Error(data.error || "Gagal menghitung ongkir.");
        if (data.freeShipping) {
          setShippingFree(true);
          setFreeShippingQuoteToken(data.quoteToken || "");
          setShippingMessage(data.message || "Gratis ongkir!");
        } else {
          const options = Array.isArray(data.pricing) ? data.pricing : [];
          setShippingOptions(options);
          if (options.length > 0) setSelectedShipping(options[0]);
        }
      } catch (error) {
        if (version === requestVersions.current.rates) {
          setShippingOptions([]);
          setShippingMessage(error.message || "Gagal menghitung ongkir.");
        }
      } finally {
        if (version === requestVersions.current.rates) setShippingLoading(false);
      }
    },
    [cart, cancelPendingRequests, clearQuote]
  );

  return {
    areaSearch,
    areaResults,
    selectedArea,
    areaLoading,
    shippingOptions,
    selectedShipping,
    setSelectedShipping,
    shippingLoading,
    shippingFree,
    shippingMessage,
    freeShippingQuoteToken,
    searchArea,
    selectArea,
    resetShipping,
  };
}
