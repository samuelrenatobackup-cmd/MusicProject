
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        const usuarioSalvo =
            localStorage.getItem("usuario") ||
            sessionStorage.getItem("usuario");

        return usuarioSalvo ? JSON.parse(usuarioSalvo) : null;
    });

    // LOGIN
    const login = (dadosUsuario, lembrar = false) => {
        localStorage.removeItem("usuario");
        sessionStorage.removeItem("usuario");

        if (lembrar) {
            localStorage.setItem(
                "usuario",
                JSON.stringify(dadosUsuario)
            );
        } else {
            sessionStorage.setItem(
                "usuario",
                JSON.stringify(dadosUsuario)
            );
        }

        setUsuario(dadosUsuario);
    };

    // ATUALIZAR DADOS DO USUARIO
    const atualizarUsuario = (dadosAtualizados) => {
        const novoUsuario = {
            ...usuario,
            ...dadosAtualizados
        };

        const estaNoLocalStorage =
            localStorage.getItem("usuario") !== null;

        if (estaNoLocalStorage) {
            localStorage.setItem(
                "usuario",
                JSON.stringify(novoUsuario)
            );
        } else {
            sessionStorage.setItem(
                "usuario",
                JSON.stringify(novoUsuario)
            );
        }

        setUsuario(novoUsuario);
    };

    // LOGOUT
    const logout = () => {
        localStorage.removeItem("usuario");
        sessionStorage.removeItem("usuario");

        setUsuario(null);
    };

    return (
        <AuthContext.Provider
            value={{
                usuario,
                setUsuario,
                login,
                logout,
                atualizarUsuario,
                autenticado: !!usuario
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
