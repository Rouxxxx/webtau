import { useDroppable } from "@dnd-kit/core";
import { getCardId, type Rank, type Slot } from "@webtau/shared";
import { cardImages } from "../assets/cardsImages.ts";


// degrees, sign flips per side: negative on the left, positive on the right
function bendRotation(i: number, n: number, tilt = -6): number {
    const t = (i - (n - 1) / 2) / ((n - 1) / 2);  // -1 at left edge, +1 at right
    return t * tilt;
}

// Returns a vertical offset in px for slot `i` of `n`, forming a symmetric arc.
// bend = how many px the ends drop below the center. Tweak to match the art.
function bendOffset(i: number, n: number, bend = 8): number {
    const t = (i - (n - 1) / 2) / ((n - 1) / 2);
    return -(t * t * bend);   // negative → ends lift up
}

function convertIndexStr(index: Rank) : string {
    if (index > 1 && index < 11) return index.toString();
    switch(index) {
        case 1: return "A";
        case 11: return "J";
        case 12: return "Q";
        case 13: return "k";
    }
    return "?";
}

export function BoardSlot({ index, slot, isAvailableSlot, scoring, onClick } : { index: number; slot: Slot, isAvailableSlot: boolean, scoring: number, onClick?: (() => void) | undefined }) {
    const { isOver, setNodeRef } = useDroppable({id: index});
    const cardId : string = (slot !== null) ? getCardId(slot) : "";

    const className = [
        "board-slot",
        isOver ? "drag-over" : "",
        isAvailableSlot ? "available" : "",
    ].filter(Boolean).join(" ");

    return (
        <div onClick={onClick}
            style={{
                '--bend': `${bendOffset(index, 13)}px`,
                '--tilt': `${bendRotation(index, 13)}deg`,
            } as React.CSSProperties} ref={setNodeRef} className={className}>
            {isAvailableSlot && <span className="slot-score">{scoring} pts</span>}
            {slot !== null && (<img src={cardImages[cardId]} className="card"/>)}
            <span className="slot-number">{convertIndexStr(index as Rank)}</span>
        </div>
    );
}