# Registro de decisões

| # | Decisão | Motivo |
|---|---|---|
| 1 | Construir a POC em etapas, uma branch e um PR por etapa | Histórico legível e revisão de cada camada isoladamente |
| 2 | Usar IA como par de programação, com revisão humana obrigatória | Ganho de velocidade sem abrir mão de responsabilidade sobre o código |
| 3 | Padronizar final de linha em LF via `.gitattributes` | A pipeline roda em Linux; evita diffs falsos e scripts quebrados vindos do Windows |