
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

    // ==========================================
    // CONSULTAS
    // ==========================================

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

    // ==========================================
    // CRUD DE PLAYLISTS PERSONALIZADAS
    // ==========================================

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

    // ==========================================
    // GERENCIAMENTO DE MÚSICAS
    // ==========================================

    // Listar músicas da playlist com seus dados completos
    public async Task<List<PlaylistMusica>> ListarMusicasAsync(
        int idPlaylist)
    {
        return await _context.Set<PlaylistMusica>()
            .Include(pm => pm.IdMusicaNavigation)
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

    // ==========================================
    // GERENCIAMENTO AUTOMÁTICO DE CURTIDAS
    // ==========================================

    // Buscar playlist de curtidas do usuário
    public async Task<Playlist?> ObterPlaylistCurtidasAsync(int idUsuario)
    {
        return await _context.Set<Playlist>()
            .FirstOrDefaultAsync(p =>
                p.IdUsuario == idUsuario &&
                p.TipoPlaylist == "Curtidas");
    }

    // Buscar ou criar playlist de curtidas
    public async Task<Playlist> ObterOuCriarPlaylistCurtidasAsync(
        int idUsuario)
    {
        var playlist = await ObterPlaylistCurtidasAsync(idUsuario);

        if (playlist != null)
            return playlist;

        playlist = new Playlist
        {
            IdUsuario = idUsuario,
            Nome = "Músicas Curtidas",
            Publica = false,
            TipoPlaylist = "Curtidas",
            DataCriacao = DateTime.Now
        };

        _context.Set<Playlist>().Add(playlist);

        try
        {
            await _context.SaveChangesAsync();
            return playlist;
        }
        catch (DbUpdateException)
        {
            // Protege contra criação duplicada simultânea
            _context.Entry(playlist).State = EntityState.Detached;

            var existente = await ObterPlaylistCurtidasAsync(idUsuario);

            if (existente != null)
                return existente;

            throw;
        }
    }

    // Curtir música
    public async Task<bool> CurtirMusicaAsync(
        int idUsuario, int idMusica)
    {
        var musicaExiste = await _context.Set<Musica>()
            .AnyAsync(m => m.IdMusica == idMusica);

        if (!musicaExiste)
            return false;

        var playlist = await ObterOuCriarPlaylistCurtidasAsync(idUsuario);

        var jaCurtida = await _context.Set<PlaylistMusica>()
            .AnyAsync(pm =>
                pm.IdPlaylist == playlist.IdPlaylist &&
                pm.IdMusica == idMusica);

        // Se já estiver curtida, não duplica
        if (jaCurtida)
            return true;

        _context.Set<PlaylistMusica>().Add(new PlaylistMusica
        {
            IdPlaylist = playlist.IdPlaylist,
            IdMusica = idMusica,
            DataAdicao = DateTime.Now
        });

        return await _context.SaveChangesAsync() > 0;
    }

    // Descurtir música
    public async Task<bool> DescurtirMusicaAsync(
        int idUsuario, int idMusica)
    {
        var playlist = await ObterPlaylistCurtidasAsync(idUsuario);

        if (playlist == null)
            return false;

        var relacao = await _context.Set<PlaylistMusica>()
            .FirstOrDefaultAsync(pm =>
                pm.IdPlaylist == playlist.IdPlaylist &&
                pm.IdMusica == idMusica);

        if (relacao == null)
            return false;

        _context.Set<PlaylistMusica>().Remove(relacao);

        return await _context.SaveChangesAsync() > 0;
    }

    // Listar músicas curtidas do usuário
    public async Task<List<Musica>> ListarMusicasCurtidasAsync(
        int idUsuario)
    {
        var playlist = await ObterPlaylistCurtidasAsync(idUsuario);

        if (playlist == null)
            return new List<Musica>();

        return await _context.Set<PlaylistMusica>()
            .Where(pm => pm.IdPlaylist == playlist.IdPlaylist)
            .OrderByDescending(pm => pm.DataAdicao)
            .Select(pm => pm.IdMusicaNavigation)
            .ToListAsync();
    }
}
