
using JSMusic.Data;
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.EntityFrameworkCore;

namespace JSMusic.Repositories;

public class IndicacaoMusicaRepository : IIndicacaoMusicaRepository
{
    private readonly AppDbContext _context;

    public IndicacaoMusicaRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<bool> ExisteIndicacaoPendenteAsync(
        int idUsuario,
        string spotifyId)
    {
        return await _context.IndicacoesMusica.AnyAsync(i =>
            i.IdUsuario == idUsuario &&
            i.SpotifyId == spotifyId &&
            i.Status == "Pendente"
        );
    }

    public async Task<IndicacaoMusica> CriarAsync(
        IndicacaoMusica indicacao)
    {
        indicacao.DataIndicacao = DateTime.UtcNow;
        indicacao.Status = "Pendente";

        _context.IndicacoesMusica.Add(indicacao);

        await _context.SaveChangesAsync();

        return indicacao;
    }

    public async Task<List<IndicacaoMusica>> ListarTodasAsync()
    {
        return await _context.IndicacoesMusica
            .Include(i => i.IdUsuarioNavigation)
            .OrderByDescending(i => i.DataIndicacao)
            .ToListAsync();
    }

    public async Task<IndicacaoMusica?> ObterPorIdAsync(
        int idIndicacao)
    {
        return await _context.IndicacoesMusica
            .FirstOrDefaultAsync(i =>
                i.IdIndicacao == idIndicacao
            );
    }

    public async Task<bool> AtualizarStatusAsync(
        int idIndicacao,
        string status)
    {
        var indicacao = await ObterPorIdAsync(idIndicacao);

        if (indicacao == null)
            return false;

        indicacao.Status = status;

        await _context.SaveChangesAsync();

        return true;
    }
    public async Task<bool> ExcluirAsync(int idIndicacao)
    {
        var indicacao = await _context.IndicacoesMusica
            .FirstOrDefaultAsync(i => i.IdIndicacao == idIndicacao);

        if (indicacao == null)
            return false;

        _context.IndicacoesMusica.Remove(indicacao);

        await _context.SaveChangesAsync();

        return true;
    }
}
