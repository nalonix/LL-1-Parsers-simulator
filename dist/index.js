import { parseGrammar } from "./grammar/parseGrammar.js";
import { computeFirstSets } from "./grammar/first.js";
import { computeFollowSets } from "./grammar/follow.js";
import { generateParseTable } from "./grammar/table.js";
import { initializeParser, stepParser } from "./parser/ll1.js";
import { computeTreeLayout } from "./tree/compute.js";
import { renderTree } from "./tree/render.js";
import { renderFirstFollowTable, renderParseTable } from "./ui/tables.js";
import { updateStateView } from "./ui/stateView.js";
// DOM Elements
const grammarInput = document.getElementById("grammar-input");
const parseGrammarBtn = document.getElementById("parse-grammar-btn");
const grammarError = document.getElementById("grammar-error");
const inputString = document.getElementById("input-string");
const stepBtn = document.getElementById("step-parser-btn");
const autoBtn = document.getElementById("auto-parser-btn");
const resetBtn = document.getElementById("reset-parser-btn");
const simulationError = document.getElementById("simulation-error");
const firstFollowContainer = document.getElementById("first-follow-container");
const parseTableContainer = document.getElementById("parse-table-container");
const stackView = document.getElementById("stack-view");
const inputBufferView = document.getElementById("input-buffer-view");
const actionView = document.getElementById("action-view");
const treeSvg = document.getElementById("tree-svg");
let currentGrammar = null;
let currentTable = null;
let currentState = null;
let autoRunInterval = null;
function clearErrors() {
    grammarError.classList.add("hidden");
    simulationError.classList.add("hidden");
    grammarError.textContent = "";
    simulationError.textContent = "";
}
function showError(el, message) {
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
        }
        else {
            stepBtn.disabled = false;
            autoBtn.disabled = false;
            initSimulator();
        }
    }
    catch (e) {
        showError(grammarError, e.message);
    }
});
function initSimulator() {
    if (!currentGrammar || !currentTable)
        return;
    const tokens = inputString.value.trim().split(/\s+/).filter(t => t.length > 0);
    currentState = initializeParser(currentGrammar, tokens);
    updateUI();
}
function updateUI() {
    if (!currentState)
        return;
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
    }
    else {
        autoRunInterval = window.setInterval(() => {
            if (currentState && currentTable && currentGrammar && !currentState.isFinished && !currentState.isError) {
                currentState = stepParser(currentState, currentTable, currentGrammar);
                updateUI();
            }
            else {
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
