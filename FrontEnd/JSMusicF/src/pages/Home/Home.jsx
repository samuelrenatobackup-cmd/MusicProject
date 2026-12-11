
import Sidebar from "../../components/Home/SideBar/SideBar";
import SearchBar from "../../components/Home/SearchBar/SearchBar.jsx";
import Featured from "../../components/Home/Featured/Featured";
import Playlist from "../../components/Home/Playlist/Playlist";
import RightPanel from "../../components/Home/RightPanel/RightPanel";
import MusicPlayer from "../../components/Home/MusicPlayer/MusicPlayer";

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
                        <Playlist />
                    </div>

                    <RightPanel />

                </div>

            </main>

            <MusicPlayer />

        </div>
    );
}

export default Home;
