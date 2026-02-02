export const EPSILON = "ε";
export const END_SYMBOL = "$";
export function isNonTerminal(symbol, grammar) {
    return grammar.nonTerminals.has(symbol);
}
export function isTerminal(symbol, grammar) {
    return grammar.terminals.has(symbol) || symbol === END_SYMBOL;
}
