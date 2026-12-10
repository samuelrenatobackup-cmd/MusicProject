
using JSMusic.DTOs.IndicacaoMusica;
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JSMusic.Controllers;

[ApiController]
[Route("api/[controller]")]
public class IndicacaoMusicaController : ControllerBase
{
    private readonly IIndicacaoMusicaRepository _repository;

    public IndicacaoMusicaController(
        IIndicacaoMusicaRepository repository)
    {
        _repository = repository;
    }

    private int ObterIdUsuario()
    {
        var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("idUsuario")?.Value;

        return int.TryParse(id, out var idUsuario)
            ? idUsuario
            : 0;
    }

    // Usuário indica uma música
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Criar(
        [FromBody] CriarIndicacaoMusicaDTO dto)
    {
        var idUsuario = ObterIdUsuario();

        if (idUsuario <= 0)
            return Unauthorized(new
            {
                mensagem = "Usuário não identificado."
            });

        if (string.IsNullOrWhiteSpace(dto.SpotifyId) ||
            string.IsNullOrWhiteSpace(dto.Nome))
        {
            return BadRequest(new
            {
                mensagem = "Informe os dados da música."
            });
        }

        var jaIndicada = await _repository.ExisteIndicacaoPendenteAsync(
            idUsuario,
            dto.SpotifyId
        );

        if (jaIndicada)
        {
            return Conflict(new
            {
                mensagem = "Você já possui uma indicação pendente dessa música."
            });
        }

        var indicacao = new IndicacaoMusica
        {
            SpotifyId = dto.SpotifyId,
            Nome = dto.Nome,
            Artistas = dto.Artistas,
            Album = dto.Album,
            DuracaoMs = dto.DuracaoMs,
            UrlImagem = dto.UrlImagem,
            SpotifyUrl = dto.SpotifyUrl,
            IdUsuario = idUsuario,
            Status = "Pendente"
        };

        await _repository.CriarAsync(indicacao);

        return Created("", new
        {
            mensagem = "Música indicada com sucesso!",
            idIndicacao = indicacao.IdIndicacao
        });
    }

    // Administrador lista todas as indicações
    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> ListarTodas()
    {
        var indicacoes = await _repository.ListarTodasAsync();

        var resposta = indicacoes.Select(i =>
            new IndicacaoMusicaRespostaDTO
            {
                IdIndicacao = i.IdIndicacao,
                SpotifyId = i.SpotifyId,
                Nome = i.Nome,
                Artistas = i.Artistas,
                Album = i.Album,
                DuracaoMs = i.DuracaoMs,
                UrlImagem = i.UrlImagem,
                SpotifyUrl = i.SpotifyUrl,
                IdUsuario = i.IdUsuario,
                NomeUsuario = i.IdUsuarioNavigation.Nome,
                DataIndicacao = i.DataIndicacao,
                Status = i.Status
            }
        );

        return Ok(resposta);
    }

    // Administrador aprova ou recusa uma indicação
    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> AtualizarStatus(
        int id,
        [FromBody] AtualizarStatusIndicacaoDTO dto)
    {
        var status = dto.Status?.Trim();

        if (status != "Pendente" &&
            status != "Aprovada" &&
            status != "Recusada")
        {
            return BadRequest(new
            {
                mensagem = "Status inválido. Use Pendente, Aprovada ou Recusada."
            });
        }

        var atualizado = await _repository.AtualizarStatusAsync(
            id,
            status
        );

        if (!atualizado)
        {
            return NotFound(new
            {
                mensagem = "Indicação não encontrada."
            });
        }

        return Ok(new
        {
            mensagem = "Status da indicação atualizado com sucesso!",
            status
        });
    }
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var excluida = await _repository.ExcluirAsync(id);

        if (!excluida)
        {
            return NotFound(new
            {
                mensagem = "Indicação não encontrada."
            });
        }

        return Ok(new
        {
            mensagem = "Indicação removida com sucesso!"
        });
    }
}
