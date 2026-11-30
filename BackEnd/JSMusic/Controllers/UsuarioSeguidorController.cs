using Microsoft.AspNetCore.Mvc;
using JSMusic.DTOs;
using JSMusic.Interfaces;

namespace JSMusic.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsuarioSeguidorController : ControllerBase
{
    private readonly IUsuarioSeguidorRepository _repository;

    public UsuarioSeguidorController(IUsuarioSeguidorRepository repository)
    {
        _repository = repository;
    }

    [HttpPost("seguir")]
    public async Task<IActionResult> Seguir([FromBody] UsuarioSeguidorDTO dto)
    {
        var resultado = await _repository.SeguirAsync(
            dto.IdUsuario,
            dto.IdSeguidor
        );

        if (!resultado)
            return BadRequest("Não foi possível seguir esse usuário.");

        return Ok("Usuário seguido com sucesso!");
    }

    [HttpDelete("deixar-de-seguir")]
    public async Task<IActionResult> DeixarDeSeguir([FromBody] UsuarioSeguidorDTO dto)
    {
        var resultado = await _repository.DeixarDeSeguirAsync(
            dto.IdUsuario,
            dto.IdSeguidor
        );

        if (!resultado)
            return NotFound("Relacionamento não encontrado.");

        return Ok("Você deixou de seguir esse usuário.");
    }

    [HttpGet("{idUsuario}/seguidores")]
    public async Task<IActionResult> ListarSeguidores(int idUsuario)
    {
        var seguidores = await _repository.ListarSeguidoresAsync(idUsuario);

        var resultado = seguidores.Select(u => new UsuarioSeguidorUsuarioDTO
        {
            IdUsuario = u.IdSeguidorNavigation.IdUsuario,
            Nome = u.IdSeguidorNavigation.Nome
        });

        return Ok(resultado);
    }

    [HttpGet("{idUsuario}/seguindo")]
    public async Task<IActionResult> ListarSeguindo(int idUsuario)
    {
        var seguindo = await _repository.ListarSeguindoAsync(idUsuario);

        var resultado = seguindo.Select(u => new UsuarioSeguidorUsuarioDTO
        {
            IdUsuario = u.IdUsuarioNavigation.IdUsuario,
            Nome = u.IdUsuarioNavigation.Nome
        });

        return Ok(resultado);
    }

    [HttpGet("{idUsuario}/seguindo/{idSeguidor}/verificar")]
    public async Task<IActionResult> VerificarSeguimento(int idUsuario, int idSeguidor)
    {
        var resultado = await _repository.VerificarSeguimentoAsync(
            idUsuario,
            idSeguidor
        );

        return Ok(new { Seguindo = resultado });
    }

    [HttpGet("{idUsuario}/contagem")]
    public async Task<IActionResult> ContarSeguidores(int idUsuario)
    {
        var seguidores = await _repository.ContarSeguidoresAsync(idUsuario);
        var seguindo = await _repository.ContarSeguindoAsync(idUsuario);

        return Ok(new
        {
            Seguidores = seguidores,
            Seguindo = seguindo
        });
    }
}