import { ParserState } from "../parser/state.js";

export function updateStateView(
    state: ParserState,
    stackEl: HTMLElement,
    inputEl: HTMLElement,
    actionEl: HTMLElement
) {
    stackEl.textContent = state.stack.map(s => s.symbol).reverse().join(" ");

    const consumed = state.input.slice(0, state.inputIndex).join(" ");
    const remaining = state.input.slice(state.inputIndex).join(" ");
    inputEl.innerHTML = `<span style="color: #94a3b8">${consumed}</span> <strong>${remaining}</strong>`;

    actionEl.textContent = state.action;
    if (state.isError) {
        actionEl.style.color = "var(--error-color)";
    } else if (state.isFinished) {
        actionEl.style.color = "var(--success-color)";
    } else {
        actionEl.style.color = "var(--text-color)";
    }
}
