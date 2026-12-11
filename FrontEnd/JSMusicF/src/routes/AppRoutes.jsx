
import { Routes, Route } from "react-router-dom";
import Favoritas from "../pages/Favoritas/Favoritas";
import Home from "../pages/Home/Home";
import Playlists from "../pages/Playlists/Playlists";
import Login from "../pages/Login/Login";
import Cadastro from "../pages/Cadastro/Cadastro";
import TornarArtista from "../pages/TornarArtista/TornarArtista";
import GerenciarUsuarios from "../pages/GerenciarUsuarios/GerenciarUsuarios";
import GerenciarMusicas from "../pages/GerenciarMusicas/GerenciarMusicas";
import Configuracoes from "../pages/Configuracoes/Configuracoes";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/Home" element={<Home />} />

            <Route path="/Playlists" element={<Playlists />} />
            <Route path="/Playlists/:id" element={<Playlists />} />

            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/artista" element={<TornarArtista />} />
            <Route path="/GerenciarUsuarios" element={<GerenciarUsuarios />} />
            <Route path="/GerenciarMusicas" element={<GerenciarMusicas />} />
            <Route path="/Configuracoes" element={<Configuracoes />} />
            <Route path="/Favoritas" element={<Favoritas />} />
        </Routes>
    );
}

export default AppRoutes;
