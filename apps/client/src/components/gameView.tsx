import { type ClientRole, type ClientAction, type Player, gameError, type Hand, type Board, type PublicGameState, getCardId, getCardFromId, type Card, isBoardSlotTaken, isCardSuited, findCardIndex, canTradeCard, type Rank, findAllAvailableSlots, findAllScoring } from "@webtau/shared";
import { DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent} from "@dnd-kit/core";
import { DraggableCard } from "./draggableCard.tsx";
import { BoardSlot } from "./boardSlot.tsx";
import { ScoreBox } from "./scoreBox.tsx";

import { cardImages } from "../assets/cardsImages.ts";
import { canDiscardHand, isPlayerTurnId } from "@webtau/engine/src/user.ts";
import { DiscardPile } from "./discardPile.tsx";
import { useState } from "react";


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

    const sensors = useSensors(useSensor(PointerSensor, {activationConstraint: { distance: 8 }}));;

    const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
    const isTurn : boolean = (role.type === "player" && isPlayerTurnId(userId, state));
    if (selectedCardId !== null && !isTurn) setSelectedCardId(null);
    
    let availableSlots : Rank[] = [];
    let scoring : number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

    const toggleSelect = (cardId: string) => setSelectedCardId((prev) => (prev === cardId ? null : cardId));

    const isPlayer1 : boolean = state.players.player1.userId === userId;
    const isPlayer2 : boolean = state.players.player2.userId === userId;
    const player   : Player = (isPlayer1) ? state.players.player1 : state.players.player2;
    const opponent : Player = (isPlayer2) ? state.players.player1 : state.players.player2;
    const score         : number = player.score
    const opponentScore : number = opponent.score;

    let hintDiv = (isTurn) ?
        <div className="game-hint">Select a card from your hand to see<br/> potential scoring.</div> :
        <div className="game-hint">Wait for your opponent to finish <br/> their turn.</div>;
 
    const hand: Hand         = player.hand;
    const opponentHand: Hand = opponent.hand;
    const board: Board = state.board;

    if (opponentHand === null || hand === null) return;
    const rotations = [-10, -4, 4, 10];
    const offsets = [0, -8, -8, 0];

    let isTradeLocked = (score === 0);
    if (selectedCardId !== null) {
        if (state.phase === "ended") throw gameError("gameNotPlaying");

        const card : Card = getCardFromId(selectedCardId);
        const canTrade: boolean = canTradeCard(player, findCardIndex(card, hand), state.tradesThisTurn);
        availableSlots = findAllAvailableSlots(card, board);
        
        scoring = findAllScoring(board);
        isTradeLocked = (isTradeLocked || !canTrade);

        if (isCardSuited(card)) hintDiv = <div className="game-hint">Card selected. Tap a highlighted slot to<br/> play it.</div>
        else                    hintDiv = <div className="game-hint">The Joker can be placed in highlighted<br/> slot(s) and replaced later.</div>
    }
    const canDiscard: boolean = (isTurn && canDiscardHand(player, board));

    return (
        <DndContext sensors={sensors}
        onDragStart={(event) => setSelectedCardId(String(event.active.id))}
        onDragEnd={(event) => {handleDragEnd(event, state, player, sendMessage)}}>
            <div className="game-table">
                {/* Opponent */}
                <div className="hand-row">
                    <ScoreBox name={opponent.displayName} score={opponentScore} isTurn={!isTurn} />
                    <div className="opponent-hand" style={{ transform: 'rotate(180deg)'}} >
                        {opponentHand.map((card, index) => {
                            const cardId = getCardId(card);
                            return <img key={cardId} src={cardImages[cardId]} className="card" style={{ transform: `translateY(${offsets[index]}px) rotate(${rotations[index]}deg)` }}/>;                    })}
                    </div>
                </div>

                {/* Board */}
                <div className="game-board">
                    {board.map((slot, index) => {
                        let card: Card;
                        if (selectedCardId !== null) card = getCardFromId(selectedCardId);
                        const isAvailableSlot = availableSlots.includes(index + 1 as Rank)
                        return <BoardSlot 
                            key={index + 1}
                            index={index + 1}
                            slot={slot}
                            isAvailableSlot={isAvailableSlot}
                            scoring={scoring[index]!}
                            onClick={isAvailableSlot ? () => handleDragBoard(card, index + 1, board, sendMessage) : undefined}
                            />
                        }
                    )}
                </div>

                {/* Current player */}
                <div className="hand-row">
                    <ScoreBox name={player.displayName} score={score} isTurn={isTurn} />
                    <div className="player-hand">
                        {hand.map((card, index) => {
                            const cardId = getCardId(card);
                            const selected = selectedCardId !== null && selectedCardId === cardId;
                            const dimmed = selectedCardId !== null && selectedCardId !== cardId;
                            return (isTurn)
                                ? <DraggableCard 
                                    key={cardId}
                                    card={card} 
                                    rotation={rotations[index]!} 
                                    offsetY={offsets[index]!} 
                                    dimmed={dimmed}
                                    selected={selected}
                                    onClick={() => toggleSelect(cardId)}/>
                                : <img key={cardId} src={cardImages[cardId]} className="card" style={{ transform: `translateY(${offsets[index]}px) rotate(${rotations[index]}deg)`, filter:"brightness(0.75)" }}/>;
                        })}
                    </div>
                </div>
            </div>
            <div className="game-options">
                <DiscardPile key={14} index={14} disabled={role.type !== "player"} locked={isTradeLocked}/>
                {role.type === "player" &&
                    <button className="perform-button" disabled={!canDiscard} onClick={() => sendMessage({type: "discardHand"})}>
                        Discard all
                    </button>
                }
            </div>
            {hintDiv}
        </DndContext>
    );

}