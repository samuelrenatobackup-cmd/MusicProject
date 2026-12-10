
using System.ComponentModel.DataAnnotations;

namespace JSMusic.DTOs.IndicacaoMusica;

public class AtualizarStatusIndicacaoDTO
{
    [Required]
    public string Status { get; set; } = null!;
}
