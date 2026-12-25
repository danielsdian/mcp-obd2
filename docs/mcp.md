# Servidor MCP

Transporte: Streamable HTTP. Todas as tools são somente leitura, com respostas enxutas e paginadas.

## Tools

| Tool | O que devolve |
| :---- | :---- |
| `status_coleta` | Último envio, última sessão e PIDs suportados |
| `listar_viagens` | Viagens por período, com duração, máximas e contagem de DTCs |
| `resumo_viagem` | Estatísticas e alertas de uma viagem |
| `consultar_serie` | Série de um PID em uma viagem, reamostrada |
| `listar_dtcs` | DTCs por período, com primeira e última ocorrência |
| `consultar_tendencia` | Evolução de uma métrica entre viagens |

## Resources

| Resource | Conteúdo |
| :---- | :---- |
| `obd2://pids` | Catálogo de PIDs, unidades e grupos |
| `obd2://limiares` | Limiares em uso nos alertas |

## Prompts

| Prompt | Uso |
| :---- | :---- |
| `analisar_ultima_viagem` | Resumo em linguagem simples, por prioridade |
| `preparar_oficina` | Dados medidos e DTCs para levar ao mecânico |

## Formato de um insight

| Campo | Exemplo (fictício) |
| :---- | :---- |
| Prioridade | atenção |
| Medido | Fuel trim longo em +12% em marcha lenta, em 3 viagens |
| Hipótese | Possível entrada de ar falsa; não confirmado |
| Próximo passo | Pedir teste de vazamento na admissão |

## Limiares iniciais

Ponto de partida genérico, **a calibrar** com dados do próprio carro. Não são especificação do fabricante.

| Sinal | Prioridade | Condição |
| :---- | :---- | :---- |
| Arrefecimento | crítico | acima de 110 °C por mais de 30 s |
| Arrefecimento | atenção | acima de 105 °C por mais de 2 min |
| Fuel trim longo | atenção | fora de ±10% de forma persistente |
| Tensão com motor ligado | atenção | abaixo de 13,0 V ou acima de 15,0 V por mais de 1 min |
| DTC pendente novo | preventivo | qualquer código |

Alguns carros variam a tensão de carga de propósito, então esse limiar pode gerar falso positivo.
