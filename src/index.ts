import { parseGrammar } from "./grammar/parseGrammar.js";
import { computeFirstSets } from "./grammar/first.js";
import { computeFollowSets } from "./grammar/follow.js";
import { generateParseTable } from "./grammar/table.js";
import { initializeParser, stepParser } from "./parser/ll1.js";
import { computeTreeLayout } from "./tree/compute.js";
import { renderTree } from "./tree/render.js";
import { renderFirstFollowTable, renderParseTable } from "./ui/tables.js";
import { updateStateView } from "./ui/stateView.js";
import { Grammar } from "./grammar/types.js";
import { ParseTable } from "./grammar/table.js";
import { ParserState } from "./parser/state.js";

// DOM Elements
const grammarInput = document.getElementById("grammar-input") as HTMLTextAreaElement;
const parseGrammarBtn = document.getElementById("parse-grammar-btn") as HTMLButtonElement;
const grammarError = document.getElementById("grammar-error") as HTMLElement;
const inputString = document.getElementById("input-string") as HTMLInputElement;
const stepBtn = document.getElementById("step-parser-btn") as HTMLButtonElement;
const autoBtn = document.getElementById("auto-parser-btn") as HTMLButtonElement;
const resetBtn = document.getElementById("reset-parser-btn") as HTMLButtonElement;
const simulationError = document.getElementById("simulation-error") as HTMLElement;
const firstFollowContainer = document.getElementById("first-follow-container") as HTMLElement;
const parseTableContainer = document.getElementById("parse-table-container") as HTMLElement;
const stackView = document.getElementById("stack-view") as HTMLElement;
const inputBufferView = document.getElementById("input-buffer-view") as HTMLElement;
const actionView = document.getElementById("action-view") as HTMLElement;
const treeSvg = document.getElementById("tree-svg") as unknown as SVGSVGElement;

let currentGrammar: Grammar | null = null;
let currentTable: ParseTable | null = null;
let currentState: ParserState | null = null;
let autoRunInterval: number | null = null;

function clearErrors() {
    grammarError.classList.add("hidden");
    simulationError.classList.add("hidden");
    grammarError.textContent = "";
    simulationError.textContent = "";
}

function showError(el: HTMLElement, message: string) {
    el.textContent = message;
    el.classList.remove("hidden");
}

parseGrammarBtn.addEventListener("click", () => {
    clearErrors();
    try {
        const input = grammarInput.value;
        currentGrammar = parseGrammar(input);
        const firstSets = computeFirstSets(currentGrammar);
        const followSets = computeFollowSets(currentGrammar, firstSets);
        const { table, conflicts } = generateParseTable(currentGrammar, firstSets, followSets);

        currentTable = table;

        renderFirstFollowTable(firstFollowContainer, currentGrammar, firstSets, followSets);
        renderParseTable(parseTableContainer, currentGrammar, currentTable);

        if (conflicts.length > 0) {
            const conflictMsgs = conflicts.map(c => `Conflict at [${c.nonTerminal}, ${c.terminal}]: ${c.productions.map(p => p.left + "->" + (p.right.join(" ") || "ε")).join(" | ")}`);
            showError(grammarError, "Grammar is not LL(1):\n" + conflictMsgs.join("\n"));
            stepBtn.disabled = true;
            autoBtn.disabled = true;
        } else {
            stepBtn.disabled = false;
            autoBtn.disabled = false;
            initSimulator();
        }
    } catch (e: any) {
        showError(grammarError, e.message);
    }
});

function initSimulator() {
    if (!currentGrammar || !currentTable) return;

    const tokens = inputString.value.trim().split(/\s+/).filter(t => t.length > 0);
    currentState = initializeParser(currentGrammar, tokens);
    updateUI();
}

function updateUI() {
    if (!currentState) return;
    updateStateView(currentState, stackView, inputBufferView, actionView);

    const { nodes, links } = computeTreeLayout(currentState.treeRoot);
    const currentNodeId = currentState.stack.length > 0 ? currentState.stack[currentState.stack.length - 1].node.id : undefined;
    renderTree(treeSvg, nodes, links, currentNodeId);

    if (currentState.isError) {
        showError(simulationError, currentState.action);
        stopAutoRun();
    }

    if (currentState.isFinished || currentState.isError) {
        stepBtn.disabled = true;
        autoBtn.disabled = true;
    }
}

stepBtn.addEventListener("click", () => {
    if (currentState && currentTable && currentGrammar) {
        currentState = stepParser(currentState, currentTable, currentGrammar);
        updateUI();
    }
});

resetBtn.addEventListener("click", () => {
    stopAutoRun();
    initSimulator();
    stepBtn.disabled = !currentTable || (grammarError.classList.contains("hidden") ? false : true);
    autoBtn.disabled = stepBtn.disabled;
    simulationError.classList.add("hidden");
});

autoBtn.addEventListener("click", () => {
    if (autoRunInterval) {
        stopAutoRun();
    } else {
        autoRunInterval = window.setInterval(() => {
            if (currentState && currentTable && currentGrammar && !currentState.isFinished && !currentState.isError) {
                currentState = stepParser(currentState, currentTable, currentGrammar);
                updateUI();
            } else {
                stopAutoRun();
            }
        }, 500);
        autoBtn.textContent = "Stop";
    }
});

function stopAutoRun() {
    if (autoRunInterval) {
        clearInterval(autoRunInterval);
        autoRunInterval = null;
        autoBtn.textContent = "Auto-run";
    }
}

// Initial parse
parseGrammarBtn.click();
