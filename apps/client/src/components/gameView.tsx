import { type ClientRole, type ClientAction, type Player, gameError, type Hand, type Board, type PublicGameState, getCardId, getCardFromId, type Card, isBoardSlotTaken, isCardSuited, findCardIndex, canTradeCard } from "@webtau/shared";
import { DndContext, type DragEndEvent} from "@dnd-kit/core";
import { DraggableCard } from "./draggableCard.tsx";
import { BoardSlot } from "./boardSlot.tsx";
import { cardImages } from "../assets/cardsImages.ts";
import { isPlayerTurnId } from "@webtau/engine/src/user.ts";
import { DiscardPile } from "./discardPile.tsx";


function handleDragBoard(card: Card, slot: number, board: Board, sendMessage: (action: ClientAction) => boolean) {
    if (isBoardSlotTaken(slot, board) && !isCardSuited(board[slot - 1]!)) {
        sendMessage({type: "stealJoker", card});
        return;
    }
    sendMessage({type: "play", card, slot});
}
function handleDragEndDiscard(card: Card, player: Player, tradesThisTurn: number, sendMessage: (action: ClientAction) => boolean) {
    const index : number = findCardIndex(card, player.hand);
    if (!canTradeCard(player, index, tradesThisTurn)) return;

    sendMessage({type: "trade", card});
}

function handleDragEnd(event: DragEndEvent, state: PublicGameState, player: Player, sendMessage: (action: ClientAction) => boolean) {
    if (state.phase !== "playing") return;

    const { active, over } = event;
    if (!over) return;

    const cardstr = String(active.id);
    const card : Card = getCardFromId(cardstr);
    const slot = Number(over.id);

    if (!Number.isInteger(slot)) return;
    // Board IDs
    if (slot > 0 && slot < 14) {
        const board: Board = state.board;
        handleDragBoard(card, slot, board, sendMessage);
        return;
    }
    // Discard pile
    handleDragEndDiscard(card, player, state.tradesThisTurn, sendMessage);
}


export function GameView({ userId, state, role, sendMessage }: { userId: string, state: PublicGameState, role: ClientRole, sendMessage: (action: ClientAction) => boolean }) {
    if (state.phase === "lobby") throw gameError("gameNotPlaying");
    const isPlayer1 : boolean = state.players.player1.userId === userId;
    const player :  Player  = (isPlayer1) ? state.players.player1 : state.players.player2;
    const opponent : Player = (isPlayer1) ? state.players.player2 : state.players.player1;

    const hand: Hand         = player.hand;
    const opponentHand: Hand = opponent.hand;
    const board: Board = state.board;

    if (opponentHand === null || hand === null) return;
    const isTurn : boolean = (role.type === "player" && isPlayerTurnId(userId, state));
    

    return (
        <DndContext onDragEnd={(event) => handleDragEnd(event, state, player, sendMessage)}>
            <div className="game-table">
                {/* Opponent */}
                <div className="opponent-hand">
                    {opponentHand.map(card => {
                        const cardId = getCardId(card);
                        return <img key={cardId} src={cardImages[cardId]} className="card" />;
                    })}
                </div>

                {/* Board */}
                <div className="game-board">
                    {board.map((slot, index) => (
                        <BoardSlot key={index + 1} index={index + 1} slot={slot}/>
                    ))}
                </div>

                {/* Current player */}
                <div className="player-hand">
                    {hand.map(card => {
                        const cardId = getCardId(card);
                        return (isTurn)
                            ? <DraggableCard key={cardId} card={card}/>
                            : <img key={cardId} src={cardImages[getCardId(card)]} className="card"/>;
                    })}
                </div>
                {role.type === "player" && 
                    <button className="bottom-left-button" disabled={!isTurn} onClick={() => sendMessage({type: "discardHand"})}>
                        Perform action
                    </button>
                }
                <DiscardPile key={14} index={14}/>
            </div>

        </DndContext>
    );

}