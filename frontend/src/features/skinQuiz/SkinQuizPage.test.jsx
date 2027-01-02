import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import SkinQuizPage from "./SkinQuizPage.jsx";
import { SKIN_QUIZ_STORAGE_KEY } from "./skinQuizData.js";

const answers = {
  afterCleansing: "oily",
  duringDay: "oily",
  productComfort: "rarelyReactive",
  mainConcern: "acne",
  routinePriority: "oilControl",
};

const products = [
  {
    id: "p1",
    name: "Oil and Acne Face Wash",
    tag: "SALICYLIC ACID · OILY/ACNE",
    category: "facewash",
    ingredients: ["Salicylic Acid", "Zinc"],
    stock: 8,
    price: 26000,
  },
  {
    id: "p9",
    name: "Acne B5 Serum",
    tag: "PANTHENOL · ACNE",
    category: "serum",
    ingredients: ["Panthenol", "Salicylic Acid"],
    stock: 6,
    price: 30000,
  },
  {
    id: "p8",
    name: "Perfect Shield Sunscreen SPF 40",
    tag: "SPF 40 · ALL TYPES",
    category: "sunscreen",
    ingredients: ["Hyaluronic Acid", "Aloe"],
    stock: 3,
    price: 26000,
  },
];

function quizView(props = {}, locale = "id") {
  return (
    <MemoryRouter initialEntries={[locale === "en" ? "/en/skin-type-quiz" : "/id/kuis-tipe-kulit"]}>
      <LocaleProvider>
        <SkinQuizPage products={products} {...props} />
      </LocaleProvider>
    </MemoryRouter>
  );
}

function renderQuiz(props = {}, locale = "id") {
  const container = document.createElement("div");
  container.id = "root";
  document.body.appendChild(container);

  return render(quizView(props, locale), { container });
}

describe("SkinQuizPage", () => {
  beforeEach(() => {
    window.localStorage.removeItem(SKIN_QUIZ_STORAGE_KEY);
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
  });

  it("memulai dengan persetujuan penyimpanan yang tidak dicentang", () => {
    renderQuiz();

    expect(screen.getByRole("checkbox").checked).toBe(false);
    expect(screen.getByText("Siap Mulai?")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /mulai kuis/i }));

    expect(screen.getByText("Pertanyaan 1 dari 5")).toBeTruthy();
    expect(window.localStorage.getItem(SKIN_QUIZ_STORAGE_KEY)).toBeNull();
  });

  it.each([false, true])("menyelesaikan kuis dengan izin penyimpanan %s", (save) => {
    renderQuiz();
    if (save) fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /mulai kuis/i }));

    for (let step = 0; step < 5; step += 1) {
      const next = screen.getByRole("button", { name: step === 4 ? /lihat hasil/i : /lanjut/i });
      expect(next.disabled).toBe(true);
      fireEvent.click(screen.getAllByRole("radio")[0]);
      expect(next.disabled).toBe(false);
      fireEvent.click(next);
    }

    expect(screen.getByText("Pilihan Produk")).toBeTruthy();
    expect(Boolean(window.localStorage.getItem(SKIN_QUIZ_STORAGE_KEY))).toBe(save);
    fireEvent.click(screen.getByRole("button", { name: /ulangi kuis/i }));
    expect(screen.getByRole("checkbox").checked).toBe(false);
    expect(window.localStorage.getItem(SKIN_QUIZ_STORAGE_KEY)).toBeNull();
  });

  it("menampilkan maksimal tiga rekomendasi dan menjaga sesi saat membuka detail", () => {
    const onOpen = vi.fn();
    renderQuiz({
      onOpen,
      session: {
        answers,
        consent: false,
        hasSavedResult: false,
      },
    });

    expect(screen.getByText("Cenderung berminyak")).toBeTruthy();
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByText("Hasil ini bukan diagnosis.")).toBeTruthy();
    expect(screen.queryByText("Jawaban dan hasil tersimpan di perangkat ini.")).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: "Lihat detail" })[0]);

    expect(onOpen).toHaveBeenCalledWith(
      expect.objectContaining({ id: "p1" }),
      expect.objectContaining({
        answers,
        consent: false,
        hasSavedResult: false,
      })
    );
  });

  it("menghitung ulang budget dan kategori yang dimiliki, lalu menambahkan pilihan yang terlihat", () => {
    const onAdd = vi.fn();
    const onOpen = vi.fn();
    renderQuiz({ onAdd, onOpen, session: { answers, consent: false } });
    fireEvent.change(screen.getByLabelText("Budget tambahan"), { target: { value: "60.000" } });
    expect(screen.getByTestId("routine-total").textContent).toContain("56.000");
    expect(screen.getByTestId("routine-remaining").textContent).toContain("4.000");
    expect(screen.getAllByRole("article")).toHaveLength(2);

    fireEvent.click(screen.getByRole("checkbox", { name: "Pembersih" }));
    expect(screen.queryByText("Oil and Acne Face Wash")).toBeNull();
    expect(screen.getByText("Perfect Shield Sunscreen SPF 40")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Tambah" })[0]);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ id: "p9" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Lihat detail" })[0]);
    expect(onOpen).toHaveBeenCalledWith(
      expect.objectContaining({ id: "p9" }),
      expect.objectContaining({
        answers,
        consent: false,
        preferences: { budget: 60000, ownedCategories: ["facewash"] },
      })
    );
    expect(window.localStorage.getItem(SKIN_QUIZ_STORAGE_KEY)).toBeNull();

    fireEvent.change(screen.getByLabelText("Budget tambahan"), { target: { value: "26000" } });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByTestId("routine-total").textContent).toContain("26.000");
    expect(screen.getByTestId("routine-remaining").textContent).toContain("Rp0");
  });

  it("menolak budget invalid tanpa menampilkan rekomendasi atau menambah produk lama", () => {
    const onAdd = vi.fn();
    renderQuiz({ onAdd, session: { answers, consent: false } });
    fireEvent.change(screen.getByLabelText("Budget tambahan"), { target: { value: "-100" } });
    expect(screen.getByRole("alert").textContent).toContain("tanpa desimal");
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Tambah" })).toBeNull();
    expect(screen.getByTestId("routine-total").textContent).toBe("—");
    expect(onAdd).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Budget tambahan"), { target: { value: "0" } });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Belum ada pilihan dalam budget ini.")).toBeTruthy();
    expect(screen.getByTestId("routine-total").textContent).toContain("Rp0");
  });

  it("tidak menawarkan pembelian tambahan jika semua kategori dimiliki", () => {
    renderQuiz({ session: { answers, consent: false } });
    for (const name of ["Pembersih", "Serum", "Sunscreen"]) {
      fireEvent.click(screen.getByRole("checkbox", { name }));
    }
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText("Tiga kategori ini sudah kamu miliki.")).toBeTruthy();
    expect(screen.getByTestId("routine-total").textContent).toContain("Rp0");
  });

  it("memulihkan rencana tersimpan dan menghapusnya tanpa kehilangan rencana yang sedang dibuka", () => {
    const rendered = renderQuiz({ session: { answers, consent: true } });
    fireEvent.change(screen.getByLabelText("Budget tambahan"), { target: { value: "60000" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Pembersih" }));
    expect(JSON.parse(window.localStorage.getItem(SKIN_QUIZ_STORAGE_KEY)).preferences).toEqual({
      budget: 60000,
      ownedCategories: ["facewash"],
    });
    rendered.unmount();
    rendered.container.remove();
    renderQuiz();
    expect(screen.getByLabelText("Budget tambahan").value).toBe("60000");
    expect(screen.getByRole("checkbox", { name: "Pembersih" }).checked).toBe(true);
    expect(screen.getByText("Tersimpan di perangkat ini.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Hapus hasil tersimpan" }));
    expect(window.localStorage.getItem(SKIN_QUIZ_STORAGE_KEY)).toBeNull();
    fireEvent.change(screen.getByLabelText("Budget tambahan"), { target: { value: "50000" } });
    expect(window.localStorage.getItem(SKIN_QUIZ_STORAGE_KEY)).toBeNull();
    expect(screen.getByText("Cenderung berminyak")).toBeTruthy();
  });

  it("mengikuti perubahan stok dan harga katalog serta menunggu data selesai dimuat", () => {
    const props = { session: { answers, consent: false }, onAdd: vi.fn() };
    const rendered = renderQuiz(props);
    fireEvent.change(screen.getByLabelText("Budget tambahan"), { target: { value: "60000" } });
    rendered.rerender(quizView({ ...props, productsLoading: true }));
    expect(screen.getByTestId("routine-total").textContent).toBe("—");
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    const changed = products.map((product) =>
      product.id === "p1" ? { ...product, stock: 0 } : { ...product, price: 100000 }
    );
    rendered.rerender(quizView({ ...props, products: changed }));
    expect(screen.getByLabelText("Budget tambahan").value).toBe("60000");
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByTestId("routine-total").textContent).toContain("Rp0");
    expect(screen.getAllByText("Belum ada pilihan")).toHaveLength(1);
  });

  it("menyediakan label English dan preset budget", () => {
    renderQuiz({ session: { answers, consent: false } }, "en");
    expect(screen.getByLabelText("Budget for additions")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /100\.000/ }));
    expect(screen.getByLabelText("Budget for additions").value).toBe("100000");
    expect(screen.getByRole("button", { name: /100\.000/ }).getAttribute("aria-pressed")).toBe(
      "true"
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Cleanser" }));
    expect(screen.queryByText("Oil and Acne Face Wash")).toBeNull();
    expect(screen.getByText("Your shopping plan")).toBeTruthy();
  });

  it("membedakan budget kosong dari angka contoh dan memformat budget tanpa mengubah sisanya", () => {
    renderQuiz({ session: { answers, consent: false } });
    const budget = screen.getByLabelText("Budget tambahan");
    expect(budget.value).toBe("");
    expect(budget.placeholder).toBe("Tanpa batas");
    expect(screen.getByRole("button", { name: "Tanpa batas" }).getAttribute("aria-pressed")).toBe(
      "true"
    );
    expect(screen.getByTestId("routine-remaining").textContent).toBe("—");
    fireEvent.change(budget, { target: { value: "150000" } });
    fireEvent.blur(budget);
    expect(budget.value).toBe("150.000");
    expect(screen.getByTestId("routine-remaining").textContent).toContain("68.000");
    fireEvent.click(screen.getByRole("button", { name: "Tanpa batas" }));
    expect(budget.value).toBe("");
    expect(screen.getByTestId("routine-remaining").textContent).toBe("—");
  });
});
