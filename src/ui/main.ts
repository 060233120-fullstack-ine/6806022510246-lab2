import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  listAvailable,
  borrowItem,
  returnItem,
  addItem,
  removeItem,
} from "../domain/borrowRules";

const USER_ID = "ก้อง";

const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");
if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ #equipment-list");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ #summary");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ #message");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ #add-form");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ #new-name");

let items: Equipment[] = loadItems();

const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

const errorText = (err: unknown): string =>
  err instanceof Error ? err.message : "เกิดข้อผิดพลาด";

// CP5
const render = (current: readonly Equipment[]): void => {
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;
  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const text = document.createElement("span");
    text.textContent =
      item.status === "available"
        ? `${item.name} · ว่าง`
        : `${item.name} · ${item.borrowedBy ?? ""} ยืม`;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.id = String(item.id);
    toggle.dataset.action = item.status === "available" ? "borrow" : "return";
    toggle.textContent = item.status === "available" ? "ยืม" : "คืน";

    const del = document.createElement("button");
    del.type = "button";
    del.dataset.id = String(item.id);
    del.dataset.action = "remove";
    del.textContent = "ลบ";

    li.append(text, " ", toggle, " ", del);
    list.append(li);
  }
};

// CP6: เพิ่มอุปกรณ์
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(errorText(err));
  }
});

// CP6: ยืม / คืน / ลบ (event delegation)
list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;
  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  try {
    if (action === "borrow") items = borrowItem(items, id, USER_ID);
    else if (action === "return") items = returnItem(items, id);
    else if (action === "remove") items = removeItem(items, id);
    else return;
    saveItems(items);
    render(items);
    showMessage(""); // สำเร็จ: ล้างข้อความเก่า
  } catch (err) {
    showMessage(errorText(err));
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
