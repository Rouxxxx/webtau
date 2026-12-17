import type { GameState, GameAction, ApplyResult } from "@webtau/shared";
import { assertNever } from "@webtau/shared";


export function apply(state: GameState, action: GameAction): ApplyResult {
    switch (action.kind) {
        case "play":        return applyPlay(state, action);
        case "trade":       return applyTrade(state, action);
        case "discardHand": return applyDiscard(state);
        case "stealJoker":  return applySteal(state, action);
        default:            return assertNever(action);
    }
}

export function applyPlay(state: GameState, action: Extract<GameAction, { kind: "play" }>) : ApplyResult {
    return {ok: true, state: state};
}
export function applyTrade(state: GameState, action: Extract<GameAction, { kind: "trade" }>) : ApplyResult {
    return {ok: true, state: state};
}
export function applyDiscard(state: GameState) : ApplyResult {
    return {ok: true, state: state};
}

export function applySteal(state: GameState, action: Extract<GameAction, { kind: "stealJoker" }>) : ApplyResult {
    return {ok: true, state: state};
}