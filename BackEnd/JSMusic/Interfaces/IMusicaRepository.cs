
using JSMusic.Models;

namespace JSMusic.Interfaces
{
    public interface IMusicaRepository
    {
        Task<Musica?> BuscarPorIdAsync(int id);
        Task<Musica> AtualizarAsync(Musica musica);
        Task<Musica?> BuscarPorSpotifyIdAsync(string spotifyId);

        Task<List<Musica>> ListarAsync();

        Task<List<Musica>> BuscarPorNomeAsync(string nome);

        Task<Musica> CadastrarAsync(Musica musica);
    }
}
