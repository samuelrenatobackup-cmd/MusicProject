
using JSMusic.Models;

namespace JSMusic.Interfaces;

public interface IPlaylistRepository
{
    // Consultas
    Task<List<Playlist>> ListarPorUsuarioAsync(int idUsuario);
    Task<Playlist?> ObterPorIdAsync(int idPlaylist);
    Task<Playlist?> ObterAcessivelAsync(int idPlaylist, int? idUsuario);

    // CRUD de playlists
    Task<Playlist> CriarAsync(Playlist playlist);
    Task<bool> AtualizarAsync(Playlist playlist);
    Task<bool> ExcluirAsync(int idPlaylist, int idUsuario);

    // Gerenciamento de músicas
    Task<List<PlaylistMusica>> ListarMusicasAsync(int idPlaylist);
    Task<bool> AdicionarMusicaAsync(int idPlaylist, int idMusica);
    Task<bool> RemoverMusicaAsync(int idPlaylist, int idMusica);
    Task<bool> AtualizarOrdemAsync(int idPlaylist, int idMusica, int posicao);

    // Gerenciamento automático de músicas curtidas
    Task<Playlist?> ObterPlaylistCurtidasAsync(int idUsuario);
    Task<Playlist> ObterOuCriarPlaylistCurtidasAsync(int idUsuario);
    Task<bool> CurtirMusicaAsync(int idUsuario, int idMusica);
    Task<bool> DescurtirMusicaAsync(int idUsuario, int idMusica);
    Task<List<Musica>> ListarMusicasCurtidasAsync(int idUsuario);

}
