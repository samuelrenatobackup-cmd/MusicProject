
import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home/Home";
import Login from "../pages/Login/Login";
import Cadastro from "../pages/Cadastro/Cadastro";
import TornarArtista from "../pages/TornarArtista/TornarArtista";
import GerenciarUsuarios from "../pages/GerenciarUsuarios/GerenciarUsuarios";
function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/Home" element={<Home />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/artista" element={<TornarArtista />} />
            <Route path="/GerenciarUsuarios"element={<GerenciarUsuarios/>} />
        </Routes>
    );
}

export default AppRoutes;
