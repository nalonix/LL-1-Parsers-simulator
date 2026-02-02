import { Symbol, Grammar, END_SYMBOL, EPSILON } from "../grammar/types.js";
import { ParseTable } from "../grammar/table.js";
import { ParserState, ParseTreeNode, StackEntry } from "./state.js";

let nodeIdCounter = 0;
function createNode(symbol: Symbol): ParseTreeNode {
    return {
        id: `node-${nodeIdCounter++}`,
        symbol,
        children: [],
        consumed: false,
        isEpsilon: symbol === EPSILON
    };
}

export function initializeParser(grammar: Grammar, inputSymbols: Symbol[]): ParserState {
    nodeIdCounter = 0;
    const rootNode = createNode(grammar.startSymbol);
    const input = [...inputSymbols, END_SYMBOL];

    return {
        stack: [
            { symbol: END_SYMBOL, node: createNode(END_SYMBOL) },
            { symbol: grammar.startSymbol, node: rootNode }
        ],
        input,
        inputIndex: 0,
        action: "Initial state",
        treeRoot: rootNode,
        isError: false,
        isFinished: false
    };
}

export function stepParser(state: ParserState, table: ParseTable, grammar: Grammar): ParserState {
    if (state.isFinished || state.isError) return state;

    const newState = { ...state, stack: [...state.stack] };
    const top = newState.stack.pop();
    const currentInput = newState.input[newState.inputIndex];

    if (!top) {
        newState.isError = true;
        newState.action = "Error: Stack is empty";
        return newState;
    }

    const { symbol: topSymbol, node: topNode } = top;

    if (grammar.terminals.has(topSymbol) || topSymbol === END_SYMBOL) {
        if (topSymbol === currentInput) {
            if (topSymbol === END_SYMBOL) {
                newState.isFinished = true;
                newState.action = "Accepted";
            } else {
                newState.inputIndex++;
                topNode.consumed = true;
                newState.action = `Matched terminal: ${topSymbol}`;
            }
        } else {
            newState.isError = true;
            newState.action = `Error: Expected ${topSymbol}, found ${currentInput}`;
        }
    } else if (grammar.nonTerminals.has(topSymbol)) {
        const row = table.get(topSymbol);
        const production = row?.get(currentInput);

        if (production) {
            newState.appliedProduction = production;
            newState.action = `Applied production: ${production.left} -> ${production.right.join(" ") || EPSILON}`;

            const children: ParseTreeNode[] = [];
            if (production.right.length === 0) {
                const epsilonNode = createNode(EPSILON);
                topNode.children = [epsilonNode];
            } else {
                // Push RHS in reverse order
                for (let i = production.right.length - 1; i >= 0; i--) {
                    const sym = production.right[i];
                    const childNode = createNode(sym);
                    children.unshift(childNode);
                    newState.stack.push({ symbol: sym, node: childNode });
                }
                topNode.children = children;
            }
        } else {
            newState.isError = true;
            newState.action = `Error: No table entry for [${topSymbol}, ${currentInput}]`;
        }
    }

    return newState;
}
