export type Symbol = string;

export interface Production {
    left: Symbol;
    right: Symbol[]; // ε is represented as []
}

export interface Grammar {
    startSymbol: Symbol;
    nonTerminals: Set<Symbol>;
    terminals: Set<Symbol>;
    productions: Production[];
}

export const EPSILON = "ε";
export const END_SYMBOL = "$";

export function isNonTerminal(symbol: Symbol, grammar: Grammar): boolean {
    return grammar.nonTerminals.has(symbol);
}

export function isTerminal(symbol: Symbol, grammar: Grammar): boolean {
    return grammar.terminals.has(symbol) || symbol === END_SYMBOL;
}
