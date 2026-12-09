
import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home/Home";
import Playlists from "../pages/Playlists/Playlists";
import Login from "../pages/Login/Login";
import Cadastro from "../pages/Cadastro/Cadastro";
import TornarArtista from "../pages/TornarArtista/TornarArtista";
import GerenciarUsuarios from "../pages/GerenciarUsuarios/GerenciarUsuarios";
import GerenciarMusicas from "../pages/GerenciarMusicas/GerenciarMusicas";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/Home" element={<Home />} />
            <Route path="/Playlists" element={<Playlists />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/artista" element={<TornarArtista />} />
            <Route path="/GerenciarUsuarios" element={<GerenciarUsuarios />} />
            <Route path="/GerenciarMusicas" element={<GerenciarMusicas />} />
        </Routes>
    );
}

export default AppRoutes;
