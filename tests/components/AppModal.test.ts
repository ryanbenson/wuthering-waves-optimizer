import { describe, it, expect, beforeEach } from "vitest";
import { render, fireEvent } from "@testing-library/vue";
import { flushPromises } from "@vue/test-utils";
import AppModal from "../../src/components/AppModal.vue";

function renderModal(props: Record<string, unknown> = {}) {
  return render({
    components: { AppModal },
    data: () => ({ props }),
    template: `
      <button @click="$refs.modal.triggerOpenModal()">open</button>
      <AppModal ref="modal" title="Title" data-test-my-dialog v-bind="props">
        <p>Body</p>
      </AppModal>
    `,
  });
}

const dialog = () => document.querySelector("dialog[data-test-my-dialog]") as HTMLDialogElement | null;

describe("AppModal", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    // jsdom doesn't implement <dialog>.showModal()/.close().
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });

  it("passes attributes to the <dialog> and shows the title next to the close button", async () => {
    const { getByText, getByRole } = renderModal();
    await fireEvent.click(getByText("open"));
    expect(dialog()?.hasAttribute("open")).toBe(true);
    expect(getByRole("heading", { name: "Title" }).parentElement?.contains(getByRole("button", { name: "Close" }))).toBe(true);
  });

  it("renders the body only while open by default, and always with lazy=false", async () => {
    expect(renderModal().queryByText("Body")).toBeNull();
    document.body.innerHTML = "";
    expect(renderModal({ lazy: false }).queryByText("Body")).not.toBeNull();
  });

  it("closes on a backdrop click", async () => {
    const open = renderModal();
    await fireEvent.click(open.getByText("open"));
    await fireEvent.click(dialog()!.querySelector(".modal-backdrop")!);
    expect(dialog()?.hasAttribute("open")).toBe(false);
  });

  it("emits close when the user closes it (✕, Esc, backdrop) but not on triggerCloseModal()", async () => {
    const { getByText, getByRole, emitted } = render({
      components: { AppModal },
      emits: ["closed"],
      template: `
        <button @click="$refs.modal.triggerOpenModal()">open</button>
        <button @click="$refs.modal.triggerCloseModal()">close from code</button>
        <AppModal ref="modal" title="Title" data-test-my-dialog @close="$emit('closed')">
          <p>Body</p>
        </AppModal>
      `,
    });
    const closes = () => emitted().closed?.length ?? 0;

    await fireEvent.click(getByText("open"));
    await fireEvent.click(getByRole("button", { name: "Close" }));
    expect(closes()).toBe(1);

    // Esc: the browser closes the <dialog> itself and fires its native close event.
    await fireEvent.click(getByText("open"));
    dialog()!.close();
    expect(closes()).toBe(2);

    await fireEvent.click(getByText("open"));
    await fireEvent.click(dialog()!.querySelector(".modal-backdrop")!);
    expect(closes()).toBe(3);

    await fireEvent.click(getByText("open"));
    await fireEvent.click(getByText("close from code"));
    expect(dialog()?.hasAttribute("open")).toBe(false);
    expect(closes()).toBe(3);
  });

  it("keeps its content when reopened before the browser's late close event arrives", async () => {
    // Real browsers fire close from a queued task, not inside close().
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
    };
    const { getByText, getByRole, queryByText } = renderModal();
    await fireEvent.click(getByText("open"));
    await fireEvent.click(getByRole("button", { name: "Close" }));
    await fireEvent.click(getByText("open"));
    dialog()!.dispatchEvent(new Event("close"));
    await flushPromises();
    expect(dialog()?.hasAttribute("open")).toBe(true);
    expect(queryByText("Body")).not.toBeNull();
  });

  it("asks beforeClose on the ✕ and Esc, and stays open while it answers false", async () => {
    let answer = false;
    const { getByText, getByRole } = renderModal({ beforeClose: async () => answer });
    await fireEvent.click(getByText("open"));

    await fireEvent.click(getByRole("button", { name: "Close" }));
    const esc = new Event("cancel", { cancelable: true });
    dialog()!.dispatchEvent(esc);
    await flushPromises();
    expect(esc.defaultPrevented).toBe(true);
    expect(dialog()?.hasAttribute("open")).toBe(true);

    answer = true;
    await fireEvent.click(getByRole("button", { name: "Close" }));
    await flushPromises();
    expect(dialog()?.hasAttribute("open")).toBe(false);
  });

  it("is a full-screen sheet on phones unless sheet is false", async () => {
    const sheet = renderModal();
    await fireEvent.click(sheet.getByText("open"));
    expect(dialog()!.querySelector(".modal-box")!.classList.contains("app-modal__box--sheet")).toBe(true);

    document.body.innerHTML = "";
    const card = renderModal({ sheet: false });
    await fireEvent.click(card.getByText("open"));
    expect(dialog()!.querySelector(".modal-box")!.classList.contains("app-modal__box--sheet")).toBe(false);
  });
});
