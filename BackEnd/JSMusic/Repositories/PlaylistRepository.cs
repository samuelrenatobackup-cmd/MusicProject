
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.EntityFrameworkCore;
using JSMusic.Data;

namespace JSMusic.Repositories;

public class PlaylistRepository : IPlaylistRepository
{
    private readonly AppDbContext _context;

    public PlaylistRepository(AppDbContext context)
    {
        _context = context;
    }

    // Listar playlists de um usuário
    public async Task<List<Playlist>> ListarPorUsuarioAsync(int idUsuario)
    {
        return await _context.Set<Playlist>()
            .Where(p => p.IdUsuario == idUsuario)
            .ToListAsync();
    }

    // Buscar playlist pelo ID
    public async Task<Playlist?> ObterPorIdAsync(int idPlaylist)
    {
        return await _context.Set<Playlist>()
            .FirstOrDefaultAsync(p => p.IdPlaylist == idPlaylist);
    }

    // Buscar playlist pública ou pertencente ao usuário
    public async Task<Playlist?> ObterAcessivelAsync(
        int idPlaylist, int? idUsuario)
    {
        return await _context.Set<Playlist>()
            .FirstOrDefaultAsync(p =>
                p.IdPlaylist == idPlaylist &&
                (p.Publica || p.IdUsuario == idUsuario));
    }

    // Criar playlist
    public async Task<Playlist> CriarAsync(Playlist playlist)
    {
        _context.Set<Playlist>().Add(playlist);
        await _context.SaveChangesAsync();

        return playlist;
    }

    // Atualizar playlist
    public async Task<bool> AtualizarAsync(Playlist playlist)
    {
        _context.Set<Playlist>().Update(playlist);

        return await _context.SaveChangesAsync() > 0;
    }

    // Excluir playlist

    public async Task<bool> ExcluirAsync(
        int idPlaylist, int idUsuario)
    {
        var playlist = await _context.Set<Playlist>()
            .FirstOrDefaultAsync(p =>
                p.IdPlaylist == idPlaylist &&
                p.IdUsuario == idUsuario &&
                p.TipoPlaylist == "Personalizada");

        if (playlist == null)
            return false;

        _context.Set<Playlist>().Remove(playlist);

        return await _context.SaveChangesAsync() > 0;
    }

    // Listar músicas da playlist
    public async Task<List<PlaylistMusica>> ListarMusicasAsync(
        int idPlaylist)
    {
        return await _context.Set<PlaylistMusica>()
            .Where(pm => pm.IdPlaylist == idPlaylist)
            .OrderBy(pm => pm.Posicao)
            .ThenBy(pm => pm.DataAdicao)
            .ToListAsync();
    }

    // Adicionar música
    public async Task<bool> AdicionarMusicaAsync(
        int idPlaylist, int idMusica)
    {
        var existe = await _context.Set<PlaylistMusica>()
            .AnyAsync(pm =>
                pm.IdPlaylist == idPlaylist &&
                pm.IdMusica == idMusica);

        if (existe)
            return false;

        var musicaExiste = await _context.Set<Musica>()
            .AnyAsync(m => m.IdMusica == idMusica);

        if (!musicaExiste)
            return false;

        _context.Set<PlaylistMusica>().Add(new PlaylistMusica
        {
            IdPlaylist = idPlaylist,
            IdMusica = idMusica
        });

        return await _context.SaveChangesAsync() > 0;
    }

    // Remover música
    public async Task<bool> RemoverMusicaAsync(
        int idPlaylist, int idMusica)
    {
        var playlistMusica = await _context.Set<PlaylistMusica>()
            .FirstOrDefaultAsync(pm =>
                pm.IdPlaylist == idPlaylist &&
                pm.IdMusica == idMusica);

        if (playlistMusica == null)
            return false;

        _context.Set<PlaylistMusica>().Remove(playlistMusica);

        return await _context.SaveChangesAsync() > 0;
    }

    // Atualizar posição da música
    public async Task<bool> AtualizarOrdemAsync(
        int idPlaylist, int idMusica, int posicao)
    {
        var playlistMusica = await _context.Set<PlaylistMusica>()
            .FirstOrDefaultAsync(pm =>
                pm.IdPlaylist == idPlaylist &&
                pm.IdMusica == idMusica);

        if (playlistMusica == null)
            return false;

        playlistMusica.Posicao = posicao;

        return await _context.SaveChangesAsync() > 0;
    }
}
