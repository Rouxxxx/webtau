import { useDraggable } from "@dnd-kit/core";
import { getCardId, type Card } from "@webtau/shared";
import { cardImages } from "../assets/cardsImages.ts";

export function DraggableCard({ card }: { card: Card }) {
    const cardId : string = getCardId(card);
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({id: cardId});

    const style = {
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isDragging ? 0.4 : 1,
    };

    return (
        <img
            ref={setNodeRef} {...listeners} {...attributes}
            src={cardImages[cardId]} style={style}
            className="card draggable"   
        />
    );
}