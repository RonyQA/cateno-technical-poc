# Convenções do projeto

Este projeto é desenvolvido com apoio de IA. Toda contribuição, humana ou gerada,
segue estas regras e passa por revisão e pipeline antes do merge.

## Código
- Regras de negócio ficam separadas da camada HTTP (`api/src/cardRules.js`).
- Configuração via variáveis de ambiente, nunca fixa no código.

## Testes
- Toda regra de negócio nova tem teste unitário, incluindo valores-limite.
- Cenários BDD em Gherkin, em português, descrevendo comportamento e não clique.
- Automação web usa Page Objects.
- Cada teste cria os próprios dados; nenhum teste depende de outro.

## Dados
- Apenas dados fictícios e números de cartão de teste públicos.
- Nunca usar código, logs ou dados reais de empresas ou clientes.

## Git
- Conventional Commits (`feat`, `fix`, `test`, `ci`, `docs`, `chore`).
- Uma branch por etapa; merge na `main` só via Pull Request com pipeline verde.