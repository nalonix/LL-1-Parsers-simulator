import { Symbol, Production } from "../grammar/types.js";

export interface ParseTreeNode {
    id: string;
    symbol: Symbol;
    children: ParseTreeNode[];
    consumed: boolean;
    isEpsilon: boolean;
}

export interface StackEntry {
    symbol: Symbol;
    node: ParseTreeNode;
}

export interface ParserState {
    stack: StackEntry[];
    input: Symbol[];
    inputIndex: number;
    action: string;
    appliedProduction?: Production;
    treeRoot: ParseTreeNode;
    isError: boolean;
    isFinished: boolean;
}
