export function ScoreBox({ name, score, isTurn }: { name: string; score: number; isTurn: boolean }) {
    return (
        <div className={`score-box${isTurn ? " active" : ""}`}>
            <div className="score-pts">{score} pts</div>
            <div className="score-nameplate">{name}</div>
            <div className="score-pts">{isTurn ? "Playing" : "Waiting"}</div>
        </div>
    );
}