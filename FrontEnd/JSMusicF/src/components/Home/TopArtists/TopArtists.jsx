
import "./TopArtists.css";

const artists = [
    {
        id: 1,
        name: "MJ Lenderman",
        image: "/src/assets/images/artists/mj-lenderman.jpg"
    },
    {
        id: 2,
        name: "David Kushner",
        image: "/src/assets/images/artists/david-kushner.jpg"
    },
    {
        id: 3,
        name: "Sabrina Carpenter",
        image: "/src/assets/images/artists/sabrina-carpenter.jpg"
    },
    {
        id: 4,
        name: "Drake",
        image: "/src/assets/images/artists/drake.jpg"
    },
    {
        id: 5,
        name: "Tinashe",
        image: "/src/assets/images/artists/tinashe.jpg"
    },
    {
        id: 6,
        name: "Joy Orbison",
        
    }
];

function TopArtists() {
    return (
        <section className="top-artists">

            <h2>Top Artist</h2>

            <div className="artists-list">

                {artists.map((artist) => (
                    <div className="artist-card" key={artist.id}>

                        <img
                            src={artist.image}
                            alt={artist.name}
                        />

                        <div className="artist-name">
                            {artist.name}
                        </div>

                    </div>
                ))}

            </div>

        </section>
    );
}

export default TopArtists;
