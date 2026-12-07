
using JSMusic.DTOs;
using JSMusic.Interfaces;

namespace JSMusic.Services
{
    public class RecommendationService
    {
        private readonly IPreferenciaGeneroRepository _preferenciaRepository;
        private readonly SpotifyService _spotifyService;

        private static readonly List<string> GenerosDescoberta = new()
        {
            "pop",
            "indie",
            "rock",
            "electronic",
            "latin",
            "jazz"
        };

        public RecommendationService(
            IPreferenciaGeneroRepository preferenciaRepository,
            SpotifyService spotifyService)
        {
            _preferenciaRepository = preferenciaRepository;
            _spotifyService = spotifyService;
        }

        public async Task<List<SpotifyMusicaDTO>> ObterRecomendacoesAsync(
            int idUsuario,
            int limite = 20)
        {
            limite = Math.Clamp(limite, 1, 50);

            var preferencias = await _preferenciaRepository
                .ListarPorUsuarioAsync(idUsuario);

            if (preferencias.Count == 0)
                return new List<SpotifyMusicaDTO>();

            var musicasFavoritas = new List<SpotifyMusicaDTO>();

            // Seleciona até 3 gêneros favoritos por consulta.
            var generosSelecionados = preferencias
                .OrderBy(_ => Random.Shared.Next())
                .Take(3)
                .ToList();

            foreach (var genero in generosSelecionados)
            {
                var resultado = await _spotifyService
                    .PesquisarMusicasPorGeneroAsync(genero, 10);

                musicasFavoritas.AddRange(resultado);
            }

            // Aproximadamente 70% das recomendações vêm
            // dos gêneros escolhidos pelo usuário.
            var quantidadeFavoritas = (int)Math.Ceiling(limite * 0.7);

            var favoritasSelecionadas = musicasFavoritas
                .GroupBy(m => m.SpotifyId)
                .Select(g => g.First())
                .OrderBy(_ => Random.Shared.Next())
                .Take(quantidadeFavoritas)
                .ToList();

            // Busca outros estilos para descobrir novas músicas.
            var generosNovos = GenerosDescoberta
                .Where(g => !preferencias.Contains(
                    g,
                    StringComparer.OrdinalIgnoreCase))
                .OrderBy(_ => Random.Shared.Next())
                .Take(2)
                .ToList();

            var musicasDescoberta = new List<SpotifyMusicaDTO>();

            foreach (var genero in generosNovos)
            {
                var resultado = await _spotifyService
                    .PesquisarMusicasPorGeneroAsync(genero, 10);

                musicasDescoberta.AddRange(resultado);
            }

            var recomendacoes = favoritasSelecionadas
                .Concat(
                    musicasDescoberta
                        .GroupBy(m => m.SpotifyId)
                        .Select(g => g.First())
                )
                .GroupBy(m => m.SpotifyId)
                .Select(g => g.First())
                .OrderBy(_ => Random.Shared.Next())
                .Take(limite)
                .ToList();

            return recomendacoes;
        }
    }
}
