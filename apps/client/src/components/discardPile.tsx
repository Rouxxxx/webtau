import { useDroppable } from "@dnd-kit/core";
import { cardImages } from "../assets/cardsImages.ts";

export function DiscardPile({ index } : { index: number }) {
    const { isOver, setNodeRef } = useDroppable({id: index});

    return (
        <div ref={setNodeRef} className={`discard-pile ${isOver ? "drag-over" : ""}`}>
            <img src={cardImages["s13"]} className="card"/>
        </div>
    );
}