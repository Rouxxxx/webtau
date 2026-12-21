import { useDroppable } from "@dnd-kit/core";

export function DiscardPile({ index, disabled, locked } : { index: number, disabled: boolean, locked: boolean }) {
    const { isOver, setNodeRef } = useDroppable({id: index});

    const className = [
        "discard-area",
        isOver && !locked ? "drag-over" : "",
        locked ? "locked" : "",
    ].filter(Boolean).join(" ");

    return (
        <div ref={setNodeRef} hidden={disabled} className={className}>
            Drag and Drop to Discard a<br/>
            Card to Draw
        </div>
    );
}