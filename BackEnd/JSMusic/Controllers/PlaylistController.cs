
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using JSMusic.DTOs;
using JSMusic.Interfaces;
using JSMusic.Models;

namespace JSMusic.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlaylistController : ControllerBase
{
    private readonly IPlaylistRepository _repository;

    public PlaylistController(IPlaylistRepository repository)
    {
        _repository = repository;
    }

    private int? ObterIdUsuario()
    {
        var id = User.FindFirstValue(ClaimTypes.NameIdentifier)
                 ?? User.FindFirstValue("idUsuario");

        return int.TryParse(id, out int idUsuario)
            ? idUsuario
            : null;
    }

    // ==========================================
    // PLAYLISTS
    // ==========================================

    // Listar playlists do usuário
    [Authorize]
    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var playlists = await _repository.ListarPorUsuarioAsync(
            idUsuario.Value);

        return Ok(playlists.Select(p => new PlaylistDTO
        {
            IdPlaylist = p.IdPlaylist,
            IdUsuario = p.IdUsuario,
            Nome = p.Nome,
            Publica = p.Publica,
            TipoPlaylist = p.TipoPlaylist,
            DataCriacao = p.DataCriacao
        }));
    }

    // Buscar playlist pelo ID
    [HttpGet("{id:int}")]
    public async Task<IActionResult> ObterPorId(int id)
    {
        var idUsuario = ObterIdUsuario();

        var playlist = await _repository.ObterAcessivelAsync(
            id, idUsuario);

        if (playlist == null)
            return NotFound("Playlist não encontrada ou privada.");

        return Ok(new PlaylistDTO
        {
            IdPlaylist = playlist.IdPlaylist,
            IdUsuario = playlist.IdUsuario,
            Nome = playlist.Nome,
            Publica = playlist.Publica,
            TipoPlaylist = playlist.TipoPlaylist,
            DataCriacao = playlist.DataCriacao
        });
    }

    // Criar playlist personalizada
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Criar([FromBody] PlaylistDTO dto)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        if (string.IsNullOrWhiteSpace(dto.Nome))
            return BadRequest("Informe o nome da playlist.");

        var playlist = new Playlist
        {
            IdUsuario = idUsuario.Value,
            Nome = dto.Nome.Trim(),
            Publica = dto.Publica,
            TipoPlaylist = "Personalizada",
            DataCriacao = DateTime.Now
        };

        var criada = await _repository.CriarAsync(playlist);

        return CreatedAtAction(
            nameof(ObterPorId),
            new { id = criada.IdPlaylist },
            new PlaylistDTO
            {
                IdPlaylist = criada.IdPlaylist,
                IdUsuario = criada.IdUsuario,
                Nome = criada.Nome,
                Publica = criada.Publica,
                TipoPlaylist = criada.TipoPlaylist,
                DataCriacao = criada.DataCriacao
            });
    }

    // Atualizar playlist
    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Atualizar(
        int id, [FromBody] PlaylistDTO dto)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var playlist = await _repository.ObterPorIdAsync(id);

        if (playlist == null || playlist.IdUsuario != idUsuario.Value)
            return NotFound("Playlist não encontrada.");

        if (playlist.TipoPlaylist != "Personalizada")
            return BadRequest("A playlist de curtidas não pode ser editada.");

        if (string.IsNullOrWhiteSpace(dto.Nome))
            return BadRequest("Informe o nome da playlist.");

        playlist.Nome = dto.Nome.Trim();
        playlist.Publica = dto.Publica;

        var atualizada = await _repository.AtualizarAsync(playlist);

        return atualizada ? NoContent() : BadRequest();
    }

    // Excluir playlist
    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var excluida = await _repository.ExcluirAsync(
            id, idUsuario.Value);

        if (!excluida)
            return NotFound("Playlist não encontrada ou não pode ser excluída.");

        return NoContent();
    }

    // ==========================================
    // MÚSICAS DAS PLAYLISTS PERSONALIZADAS
    // ==========================================

    // Listar músicas de uma playlist
    [HttpGet("{id:int}/musicas")]
    public async Task<IActionResult> ListarMusicas(int id)
    {
        var idUsuario = ObterIdUsuario();

        var playlist = await _repository.ObterAcessivelAsync(
            id, idUsuario);

        if (playlist == null)
            return NotFound("Playlist não encontrada ou privada.");

        var musicas = await _repository.ListarMusicasAsync(id);

        return Ok(musicas.Select(pm => new PlaylistDTO
        {
            IdPlaylist = pm.IdPlaylist,
            IdMusica = pm.IdMusica,

            NomeMusica = pm.IdMusicaNavigation.Nome,
            Artistas = pm.IdMusicaNavigation.Artistas,
            Album = pm.IdMusicaNavigation.Album,

            DuracaoMs = pm.IdMusicaNavigation.DuracaoMs,

            UrlImagem = pm.IdMusicaNavigation.UrlImagem,
            UrlAudio = pm.IdMusicaNavigation.UrlAudio,
            SpotifyUrl = pm.IdMusicaNavigation.SpotifyUrl,

            DataAdicao = pm.DataAdicao,
            Posicao = pm.Posicao
        }));
    }

    // Adicionar música à playlist
    [Authorize]
    [HttpPost("{id:int}/musicas")]
    public async Task<IActionResult> AdicionarMusica(
        int id, [FromBody] PlaylistDTO dto)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var playlist = await _repository.ObterPorIdAsync(id);

        if (playlist == null || playlist.IdUsuario != idUsuario.Value)
            return NotFound("Playlist não encontrada.");

        if (playlist.TipoPlaylist != "Personalizada")
            return BadRequest(
                "Utilize a funcionalidade de curtidas para adicionar músicas à playlist automática.");

        if (dto.IdMusica == null)
            return BadRequest("Informe o ID da música.");

        var adicionada = await _repository.AdicionarMusicaAsync(
            id, dto.IdMusica.Value);

        if (!adicionada)
            return BadRequest("Música inexistente ou já adicionada.");

        return Ok("Música adicionada à playlist.");
    }

    // Remover música da playlist
    [Authorize]
    [HttpDelete("{id:int}/musicas/{idMusica:int}")]
    public async Task<IActionResult> RemoverMusica(
        int id, int idMusica)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var playlist = await _repository.ObterPorIdAsync(id);

        if (playlist == null || playlist.IdUsuario != idUsuario.Value)
            return NotFound("Playlist não encontrada.");

        if (playlist.TipoPlaylist != "Personalizada")
            return BadRequest(
                "A playlist de curtidas deve ser alterada pela funcionalidade de curtidas.");

        var removida = await _repository.RemoverMusicaAsync(
            id, idMusica);

        if (!removida)
            return NotFound("Música não encontrada na playlist.");

        return NoContent();
    }

    // Atualizar posição da música
    [Authorize]
    [HttpPut("{id:int}/musicas/{idMusica:int}/ordem")]
    public async Task<IActionResult> AtualizarOrdem(
        int id, int idMusica, [FromBody] PlaylistDTO dto)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var playlist = await _repository.ObterPorIdAsync(id);

        if (playlist == null || playlist.IdUsuario != idUsuario.Value)
            return NotFound("Playlist não encontrada.");

        if (playlist.TipoPlaylist != "Personalizada")
            return BadRequest(
                "A ordem da playlist de curtidas não pode ser alterada.");

        if (dto.Posicao == null || dto.Posicao < 0)
            return BadRequest("Informe uma posição válida.");

        var atualizada = await _repository.AtualizarOrdemAsync(
            id, idMusica, dto.Posicao.Value);

        if (!atualizada)
            return NotFound("Música não encontrada na playlist.");

        return NoContent();
    }

    // ==========================================
    // MÚSICAS CURTIDAS
    // ==========================================

    // Listar músicas curtidas pelo usuário
    [Authorize]
    [HttpGet("curtidas")]
    public async Task<IActionResult> ListarCurtidas()
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var musicas = await _repository.ListarMusicasCurtidasAsync(
            idUsuario.Value);

        return Ok(musicas.Select(m => new
        {
            m.IdMusica,
            m.SpotifyId,
            m.Nome,
            m.Artistas,
            m.Album,
            m.DuracaoMs,
            m.UrlImagem,
            m.UrlAudio,
            m.SpotifyUrl
        }));
    }

    // Curtir música
    [Authorize]
    [HttpPost("curtidas/{idMusica:int}")]
    public async Task<IActionResult> Curtir(int idMusica)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var resultado = await _repository.CurtirMusicaAsync(
            idUsuario.Value, idMusica);

        if (!resultado)
            return NotFound("Música não encontrada.");

        return Ok(new
        {
            mensagem = "Música curtida com sucesso!"
        });
    }

    // Descurtir música
    [Authorize]
    [HttpDelete("curtidas/{idMusica:int}")]
    public async Task<IActionResult> Descurtir(int idMusica)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario == null)
            return Unauthorized();

        var resultado = await _repository.DescurtirMusicaAsync(
            idUsuario.Value, idMusica);

        if (!resultado)
            return NotFound("Música não encontrada nas suas curtidas.");

        return Ok(new
        {
            mensagem = "Música removida das curtidas."
        });
    }
}
