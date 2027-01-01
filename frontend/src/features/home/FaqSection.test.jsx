import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { FaqSection } from "./HomeSections.jsx";

afterEach(cleanup);

function renderFaq(locale = "id", props = { pageMode: true }) {
  return render(
    <MemoryRouter initialEntries={[`/${locale}/faq`]}>
      <LocaleProvider>
        <FaqSection {...props} />
      </LocaleProvider>
    </MemoryRouter>
  );
}

it("filters topics and searches answers, then resets an empty result", () => {
  renderFaq();
  const topics = screen.getByRole("navigation", { name: "Topik Bantuan" });
  fireEvent.click(within(topics).getByRole("button", { name: /Pengiriman/ }));
  expect(screen.getByRole("status").textContent).toBe("3 Pertanyaan");
  const question = screen.getByRole("button", { name: "Berapa lama pengiriman?" });
  fireEvent.click(question);
  expect(question.getAttribute("aria-expanded")).toBe("true");
  const answer = screen.getByRole("region", { name: "Berapa lama pengiriman?" });
  expect(answer.textContent).toContain("4–7 hari kerja");
  expect(question.getAttribute("aria-controls")).toBe(answer.id);

  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "tidak-ada-hasil" } });
  expect(screen.queryByRole("region")).toBeNull();
  expect(screen.getByText("Pertanyaan Tidak Ditemukan")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));
  expect(screen.getByRole("status").textContent).toBe("12 Pertanyaan");
  expect(screen.getByRole("searchbox").value).toBe("");
});

it("supports English topics and opens GESA from the contact action", () => {
  const onContact = vi.fn();
  window.addEventListener("mg:open-gesa-chat", onContact);
  try {
    renderFaq("en");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "QRIS" } });
    expect(screen.getByRole("status").textContent).toBe("1 Question");
    expect(
      screen.getByRole("button", { name: "Which payment methods are available?" })
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear Search" }));
    expect(screen.getByRole("status").textContent).toBe("12 Questions");
    fireEvent.click(screen.getByRole("button", { name: /Ask GESA/ }));
    expect(onContact).toHaveBeenCalledTimes(1);
  } finally {
    window.removeEventListener("mg:open-gesa-chat", onContact);
  }
});

it("keeps the home preview limited to five questions", () => {
  const onViewAll = vi.fn();
  renderFaq("id", { onViewAll });
  expect(screen.queryByRole("searchbox")).toBeNull();
  expect(screen.getAllByRole("button", { expanded: false })).toHaveLength(5);
  fireEvent.click(screen.getByRole("button", { name: /Lihat semua FAQ/ }));
  expect(onViewAll).toHaveBeenCalledOnce();
});
