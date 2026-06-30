import { useState } from "react";
import { AdminSlotNotas } from "./AdminSlotNotas";
import { AdminPromocoes } from "./AdminPromocoes";
import "./AdminPanel.css";

type AbaAdmin = "notas" | "promocoes";

export function AdminPanel() {
    const [abaAtiva, setAbaAtiva] = useState<AbaAdmin>("notas");

    const abas: Array<{ id: AbaAdmin; label: string }> = [
        { id: "notas", label: "Slot de Notas" },
        { id: "promocoes", label: "Promoções" },
    ];

    return (
        <div className="admin-panel">
            <nav className="admin-nav">
                {abas.map((aba) => (
                    <button
                        key={aba.id}
                        onClick={() => setAbaAtiva(aba.id)}
                        style={{
                            backgroundColor: aba.id === abaAtiva ? "#333" : "#ddd",
                            color: aba.id === abaAtiva ? "white" : "#333",
                        }}
                    >
                        {aba.label}
                    </button>
                ))}
            </nav>

            <main className="admin-main">
                {abaAtiva === "notas" && <AdminSlotNotas />}
                {abaAtiva === "promocoes" && <AdminPromocoes />}
            </main>
        </div>
    );
}