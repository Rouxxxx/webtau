import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";

import { AdminPage } from "./pages/adminPage.tsx";
import { RoomPage } from "./pages/roomPage.tsx";
import { HomePage } from "./pages/homePage.tsx";
import './index.css';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Homepage */}
                <Route path="/" element={<HomePage/>} />

                {/* Admin page */}
                <Route path="/admin" element={<AdminPage/>} />

                {/* Room page with dynamic GUID */}
                <Route path="/room/:roomID" element={<RoomRoute/>} />

                {/* Unknown routes → homepage */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

import { useParams } from "react-router";

function RoomRoute() {
    const { roomID } = useParams<{ roomID: string }>();
    return <RoomPage roomID={roomID!} />;
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>
);