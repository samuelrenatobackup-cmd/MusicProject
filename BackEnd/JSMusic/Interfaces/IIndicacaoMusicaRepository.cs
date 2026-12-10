
using JSMusic.Models;

namespace JSMusic.Interfaces;

public interface IIndicacaoMusicaRepository
{
    Task<bool> ExisteIndicacaoPendenteAsync(
        int idUsuario,
        string spotifyId
    );

    Task<IndicacaoMusica> CriarAsync(
        IndicacaoMusica indicacao
    );

    Task<List<IndicacaoMusica>> ListarTodasAsync();

    Task<IndicacaoMusica?> ObterPorIdAsync(
        int idIndicacao
    );

    Task<bool> AtualizarStatusAsync(
        int idIndicacao,
        string status
    );
    Task<bool> ExcluirAsync(int idIndicacao);
}
