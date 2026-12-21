import { useDraggable } from "@dnd-kit/core";
import { getCardId, type Card } from "@webtau/shared";
import { cardImages } from "../assets/cardsImages.ts";

export function DraggableCard({ card, rotation, offsetY, dimmed, selected, onClick }: { card: Card, rotation: number, offsetY: number, dimmed: boolean, selected: boolean, onClick?: () => void }) {
    const cardId : string = getCardId(card);
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({id: cardId});
    const additionalOffset = (selected) ? 10 : 0;

    const rotationStyle = isDragging ? "" : ` rotate(${rotation}deg)`;
    const style = {
        transform: transform ? 
            `translate3d(${transform.x}px, ${transform.y + offsetY}px, 0) ${rotationStyle}` :
            `translateY(${offsetY  - additionalOffset}px) rotate(${rotation}deg)`,
        opacity: isDragging ? 0.7 : 1,
        zIndex: isDragging ? 100 : selected ? 50 : 1,
        transition: isDragging ? undefined : "transform 150ms ease, opacity 150ms ease",
        filter: dimmed && !isDragging ? "brightness(0.75)" : undefined
    };

    return (
        <img
            ref={setNodeRef} {...listeners} {...attributes}
            src={cardImages[cardId]} style={style}
            className="card draggable"
            onClick={onClick}
        />
    );
}