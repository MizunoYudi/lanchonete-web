import { useState } from "react";
import type { Cliente } from "./types";
import { Login } from "./components/Login";
import { AdminPanel } from "./components/AdminPanel";
import { InserirCredito } from "./components/InserirCredito";
import { ComprarCoxinha } from "./components/ComprarCoxinha";
import { TrocaSabor } from "./components/TrocaSabor";
import { Extrato } from "./components/Extrato";
import "./App.css";

type Aba = "credito" | "comprar" | "trocar" | "extrato";

export default function App() {
	const [cliente, setCliente] = useState<Cliente | null>(null);
	const [mostraAdmin, setMostraAdmin] = useState(false);
	const [abaAtiva, setAbaAtiva] = useState<Aba>("comprar");

	if (mostraAdmin) {
		return (
			<div>
				<header className="app-header">
					<div className="app-header-content">
						<div>
							<h1>🥙 Lanchonete IF</h1>
							<p>🔑 Painel de Controle</p>
						</div>
						<button onClick={() => setMostraAdmin(false)}>Voltar</button>
					</div>
				</header>
				<main className="app-main">
					<AdminPanel />
				</main>
			</div>
		);
	}

	if (!cliente) {
		return (
			<Login
				onLogin={setCliente}
				onAcessarAdmin={() => setMostraAdmin(true)}
			/>
		);
	}

	function atualizarSaldo(novoSaldo: number) {
		setCliente((atual) => (atual ? { ...atual, saldo: novoSaldo } : atual));
	}

	const abas: Array<{ id: Aba; label: string }> = [
		{ id: "credito", label: "Crédito" },
		{ id: "comprar", label: "Comprar" },
		{ id: "trocar", label: "Trocar" },
		{ id: "extrato", label: "Extrato" },
	];

	return (
		<div>
			<header className="app-header">
				<div className="app-header-content">
					<div>
						<h1>🥙 Lanchonete IF</h1>
						<p>{cliente.nome} · Saldo: R$ {(cliente.saldo ?? 0).toFixed(2)}</p>
					</div>
					<button onClick={() => setCliente(null)}>Sair</button>
				</div>
			</header>

			<nav className="app-nav">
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

			<main className="app-main">
				{abaAtiva === "credito" && (
					<InserirCredito
						clienteId={cliente.id}
						saldoAtual={cliente.saldo ?? 0}
						onCreditoInserido={atualizarSaldo}
					/>
				)}
				{abaAtiva === "comprar" && (
					<ComprarCoxinha clienteId={cliente.id} onSaldoAtualizado={atualizarSaldo} />
				)}
				{abaAtiva === "trocar" && (
					<TrocaSabor clienteId={cliente.id} onSaldoAtualizado={atualizarSaldo} />
				)}
				{abaAtiva === "extrato" && (
					<Extrato clienteId={cliente.id} onSaldoAtualizado={atualizarSaldo} />
				)}
			</main>
		</div>
	);
}