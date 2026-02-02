export interface TreePoint {
    x: number;
    y: number;
}

export interface RenderNode {
    id: string;
    symbol: string;
    x: number;
    y: number;
    consumed: boolean;
    isEpsilon: boolean;
}

export interface RenderLink {
    source: TreePoint;
    target: TreePoint;
}
