import { useDroppable } from "@dnd-kit/core";
import { getCardId, type Slot } from "@webtau/shared";
import { cardImages } from "../assets/cardsImages.ts";

export function BoardSlot({ index, slot } : { index: number; slot: Slot }) {
    const { isOver, setNodeRef } = useDroppable({id: index});
    const cardId : string = (slot !== null) ? getCardId(slot) : "";

    return (
        <div ref={setNodeRef} className={`board-slot ${isOver ? "drag-over" : ""}`}>
            {slot !== null && (<img src={cardImages[cardId]} className="card"/>)}
        </div>
    );
}