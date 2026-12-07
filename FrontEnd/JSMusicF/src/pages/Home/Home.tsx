
import Sidebar from "../../components/Home/SideBar/SideBar";
import SearchBar from "../../components/Home/Searchbar/SearchBar";
import Featured from "../../components/Home/Featured/Featured";
import TopArtists from "../../components/Home/TopArtists/TopArtists";
import Playlist from "../../components/Home/Playlist/Playlist";
import RightPanel from "../../components/Home/RightPanel/RightPanel";
import MusicPlayer from "../../components/Home/MusicPlayer/MusicPlayer";
import PreferenciasGenero from "../../components/Home/PreferenciasGenero/PreferenciasGenero";

import "./Home.css";

function Home() {
    return (
        <div className="home-container">

            <Sidebar />

            <main className="home-main">

                <SearchBar />

                <div className="home-layout">

                    <div className="home-content">
                        <Featured />
                        <TopArtists />
                        <Playlist />
                    </div>

                    <RightPanel />

                </div>

            </main>

            <MusicPlayer />

            <PreferenciasGenero />

        </div>
    );
}

export default Home;
