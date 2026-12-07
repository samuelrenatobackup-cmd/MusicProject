
using Microsoft.AspNetCore.Mvc;

namespace JSMusic.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GeneroController : ControllerBase
    {
        private static readonly List<string> Generos = new()
        {
            // POP
            "Pop", "Dance Pop", "Synth Pop", "Electropop", "Indie Pop",
            "Dream Pop", "Art Pop", "Teen Pop", "K-Pop", "J-Pop",
            "C-Pop", "Latin Pop", "Britpop", "Power Pop", "Baroque Pop",

            // ROCK
            "Rock", "Classic Rock", "Alternative Rock", "Indie Rock",
            "Hard Rock", "Soft Rock", "Progressive Rock", "Punk Rock",
            "Pop Rock", "Psychedelic Rock", "Garage Rock", "Grunge",
            "Post-Rock", "Gothic Rock", "Glam Rock", "Southern Rock",
            "Arena Rock", "Blues Rock", "Folk Rock", "Surf Rock",
            "Post-Punk", "New Wave", "Shoegaze", "Emo", "Math Rock",

            // METAL
            "Heavy Metal", "Thrash Metal", "Death Metal", "Black Metal",
            "Power Metal", "Symphonic Metal", "Progressive Metal",
            "Doom Metal", "Nu Metal", "Metalcore", "Deathcore",
            "Folk Metal", "Gothic Metal", "Industrial Metal", "Speed Metal",

            // HIP-HOP / RAP
            "Hip-Hop", "Rap", "Trap", "Drill", "Boom Bap",
            "Conscious Rap", "Gangsta Rap", "Old School Hip-Hop",
            "Alternative Hip-Hop", "Cloud Rap", "Mumble Rap",
            "Jazz Rap", "Latin Rap", "UK Rap", "Lo-Fi Hip-Hop",
            "Phonk", "Emo Rap", "Brazilian Rap", "Grime", "Freestyle Rap",

            // FUNK
            "Funk", "Funk Carioca", "Funk Melody", "Funk Ostentação",
            "Funk Mandelão", "Funk 150 BPM", "Funk Rave",
            "Funk Soul", "Electro Funk", "Disco Funk",

            // ELETRÔNICA
            "Electronic", "House", "Deep House", "Tech House",
            "Progressive House", "Future House", "Bass House",
            "Techno", "Minimal Techno", "Melodic Techno",
            "Trance", "Psytrance", "Progressive Trance",
            "Hardstyle", "Hardcore", "Drum and Bass", "Jungle",
            "Dubstep", "Brostep", "Future Bass", "Big Room",
            "EDM", "Electro House", "Ambient", "Downtempo",
            "Chillout", "IDM", "Breakbeat", "UK Garage",
            "Garage", "Disco", "Nu Disco", "Eurodance",
            "Synthwave", "Vaporwave", "Industrial",

            // BRASIL
            "MPB", "Bossa Nova", "Samba", "Pagode",
            "Samba Rock", "Samba Enredo", "Choro",
            "Tropicalia", "Brega", "Brega Funk", "Piseiro",
            "Forró", "Forró Universitário", "Forró Eletrônico",
            "Xote", "Baião", "Axé", "Arrocha",
            "Sertanejo", "Sertanejo Universitário",
            "Sertanejo Raiz", "Moda de Viola",
            "Música Caipira", "Maracatu", "Frevo",
            "Manguebeat", "Carimbó", "Lambada",
            "Música Gaúcha", "Vanerão", "Música Regional Brasileira",

            // LATINA
            "Reggaeton", "Latin Trap", "Salsa", "Bachata",
            "Merengue", "Cumbia", "Latin Jazz", "Bolero",
            "Tango", "Flamenco", "Mariachi", "Regional Mexican",
            "Ranchera", "Corridos", "Dembow", "Mambo",
            "Cha-Cha-Cha", "Latin R&B", "Salsa Romantica",

            // R&B / SOUL
            "R&B", "Contemporary R&B", "Alternative R&B",
            "Neo Soul", "Soul", "Classic Soul", "Motown",
            "Funk Soul", "Quiet Storm", "New Jack Swing",
            "Disco Soul", "Blue-Eyed Soul", "Gospel Soul",

            // JAZZ / BLUES
            "Jazz", "Smooth Jazz", "Bebop", "Swing",
            "Cool Jazz", "Free Jazz", "Fusion Jazz",
            "Acid Jazz", "Jazz Funk", "Big Band",
            "Blues", "Delta Blues", "Chicago Blues",
            "Electric Blues", "Country Blues", "Jump Blues",

            // REGGAE
            "Reggae", "Roots Reggae", "Dancehall", "Dub",
            "Ska", "Rocksteady", "Lovers Rock",
            "Reggae Fusion", "Ragga", "Soca", "Calypso",

            // COUNTRY / FOLK
            "Country", "Country Pop", "Country Rock",
            "Bluegrass", "Americana", "Folk",
            "Indie Folk", "Traditional Folk", "Contemporary Folk",
            "Celtic Folk", "Acoustic", "Singer-Songwriter",
            "Outlaw Country", "Alternative Country",

            // CLÁSSICA / INSTRUMENTAL
            "Classical", "Opera", "Orchestral",
            "Baroque", "Romantic Classical", "Chamber Music",
            "Symphony", "Piano Solo", "Neoclassical",
            "Instrumental", "Soundtrack", "Film Score",
            "Video Game Music", "Post-Classical",

            // GOSPEL / RELIGIOSA
            "Gospel", "Contemporary Gospel", "Traditional Gospel",
            "Christian Rock", "Christian Pop", "Worship",
            "Contemporary Christian", "Christian Hip-Hop",
            "Louvor e Adoração", "Música Católica",

            // ÁSIA / OUTROS
            "Korean R&B", "Korean Hip-Hop", "Korean Ballad",
            "Korean Indie", "J-Rock", "J-Metal",
            "J-Indie", "City Pop", "Anime Music",
            "Mandopop", "Cantopop", "Thai Pop",
            "Afrobeats", "Afropop", "Amapiano",
            "Highlife", "Afro House", "Kizomba",
            "Zouk", "Amapiano Soul", "Arabic Pop",
            "Indian Classical", "Bollywood", "Bhangra",
            "Turkish Pop", "Persian Pop", "Russian Pop",

            // ALTERNATIVOS / CONTEMPORÂNEOS
            "Lo-Fi", "Trip-Hop", "Darkwave", "Cold Wave",
            "Witch House", "Hyperpop", "Glitch Pop",
            "Experimental", "Noise", "Noise Rock",
            "Post-Industrial", "EBM", "Dark Ambient",
            "New Age", "Meditation Music", "Chillwave",
            "Bedroom Pop", "Slowcore", "Post-Hardcore",
            "Screamo", "Hardcore Punk", "Melodic Hardcore",
            "Pop Punk", "Skate Punk", "Riot Grrrl"
        };

        [HttpGet]
        public IActionResult Listar()
        {
            return Ok(Generos
                .OrderBy(g => g)
                .Select((nome, index) => new
                {
                    id = index + 1,
                    nome
                }));
        }
    }
}
