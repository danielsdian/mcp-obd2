# mcp-obd2

Coletor Android e servidor MCP para telemetria OBD-II **somente leitura**, via adaptador Bluetooth LE.

> **Estado: planejamento.** Ainda não há código executável nem teste em carro. O que depende de medição está marcado como **a verificar**.

## Overview (English)

**mcp-obd2** pairs an Android collector with a self-hosted server: the app reads OBD-II data from a BLE adapter, buffers it offline and uploads it over HTTPS; the server stores it in PostgreSQL and exposes **read-only** [Model Context Protocol](https://modelcontextprotocol.io) tools so an assistant can turn trips into prioritized insights. Project status: planning. Documentation is in Portuguese.

## Como funciona

```mermaid
flowchart LR
  car["Porta OBD-II"] --> adp["Adaptador BLE"]
  adp <--> app["App Android<br/>coleta e buffer"]
  app -- "HTTPS + token do aparelho" --> ing["Ingestão"]
  subgraph vps["VPS (Docker, atrás de proxy reverso)"]
    ing --> db[("PostgreSQL")]
    db --> mcp["Servidor MCP<br/>somente leitura"]
  end
  mcp <--> ai["Claude"]
```

## Estrutura

| Pasta | Conteúdo |
| :---- | :---- |
| [`android/`](android/README.md) | App coletor em Kotlin |
| [`server/`](server/README.md) | Ingestão, servidor MCP e esquema do banco |
| [`docs/`](docs) | Arquitetura, plano, OBD-II, dados, MCP e segurança |

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Plano em fases](docs/plano.md)
- [Adaptadores, PIDs e polling](docs/obd2.md)
- [Formato de dados](docs/dados.md)
- [Tools, resources e prompts do MCP](docs/mcp.md)
- [Segurança e privacidade](docs/seguranca.md)

## Regras do projeto

- Somente leitura: nada de UDS nem de escrita no carro.
- Sem interação enquanto dirige: coleta em segundo plano, análise depois.
- Nenhum dado real no repositório (CSV, VIN, localização, tokens, domínios).
- OBD-II não enxerga tudo: ruído, suspensão, freios e vazamentos não aparecem diretamente nos PIDs.

## Licença

[AGPL-3.0](LICENSE).

O mantenedor quer poder oferecer também uma licença comercial no futuro (licenciamento duplo). Por isso, contribuições externas só poderão ser aceitas com um CLA (acordo de licença de contribuidor), que ainda não existe.
