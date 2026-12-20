import { useState } from "react";

export function AdminPage() {
    const [token, setToken] = useState("");
    const [roomUrl, setRoomUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function createRoom() {
        const res = await fetch("http://localhost:3001/api/admin/room/create", {
            method: "POST",
            headers: {"Authorization": `Bearer ${token}`},
        });
        if (!res.ok) return setError(`HTTP ${res.status}`);   // 401 = bad token
        const response = await res.json();
        console.log(response);
        setRoomUrl(`${window.location.origin}/room/${response.message}`);
    }

    return (
        <main>
        {roomUrl === null ? (
            <>
            <input type="password" value={token} onChange={e => setToken(e.target.value)} />
            <button onClick={createRoom}>Create room</button>
            {error && <p role="alert">{error}</p>}
            </>
        ) : (
            <>
            <p>Share this link:</p>
            <code>{roomUrl}</code>
            <button onClick={() => navigator.clipboard.writeText(roomUrl)}>Copy</button>
            <a href={roomUrl}>Open room →</a>
            </>
        )}
        </main>
    );
}
