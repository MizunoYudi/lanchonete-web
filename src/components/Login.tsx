import { useState } from "react";
import { login, registrar, extrairMensagemErro } from "../api/api";
import type { Cliente } from "../types";
import "./Login.css";

interface LoginProps {
    onLogin: (cliente: Cliente) => void;
    onAcessarAdmin: () => void;
}

export function Login({ onLogin, onAcessarAdmin }: LoginProps) {
    const [modo, setModo] = useState<"login" | "registro">("login");
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleLogin() {
        if (!email || !senha) {
            setErro("Preencha email e senha");
            return;
        }

        setErro("");
        setCarregando(true);

        try {
            const cliente = await login(email, senha);
            onLogin(cliente);
        } catch (err) {
            setErro(extrairMensagemErro(err));
        } finally {
            setCarregando(false);
        }
    }

    async function handleRegistro() {
        if (!nome || !email || !senha) {
            setErro("Preencha todos os campos");
            return;
        }

        setErro("");
        setCarregando(true);

        try {
            const cliente = await registrar(nome, email, senha);
            onLogin(cliente);
        } catch (err) {
            setErro(extrairMensagemErro(err));
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>🥙 Lanchonete IF</h1>

                <div className="login-tabs">
                    <button
                        className={`tab ${modo === "login" ? "ativo" : ""}`}
                        onClick={() => setModo("login")}
                    >
                        Login
                    </button>
                    <button
                        className={`tab ${modo === "registro" ? "ativo" : ""}`}
                        onClick={() => setModo("registro")}
                    >
                        Registrar
                    </button>
                </div>

                {erro && <p className="login-erro">{erro}</p>}

                {modo === "login" ? (
                    <div className="login-form">
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seu@email.com"
                            />
                        </div>

                        <div className="form-group">
                            <label>Senha</label>
                            <input
                                type="password"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            onClick={handleLogin}
                            disabled={carregando}
                            className="login-button"
                        >
                            {carregando ? "Entrando..." : "Entrar"}
                        </button>
                    </div>
                ) : (
                    <div className="login-form">
                        <div className="form-group">
                            <label>Nome</label>
                            <input
                                type="text"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Seu nome"
                            />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seu@email.com"
                            />
                        </div>

                        <div className="form-group">
                            <label>Senha</label>
                            <input
                                type="password"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            onClick={handleRegistro}
                            disabled={carregando}
                            className="login-button"
                        >
                            {carregando ? "Registrando..." : "Criar Conta"}
                        </button>
                    </div>
                )}

                <button onClick={onAcessarAdmin} className="admin-access-button">
                    🔑 Painel de Controle
                </button>
            </div>
        </div>
    );
}