# Plano

## Fase 0: validar o hardware (sem código)

Com um app pronto (Car Scanner) e o Vgate:

- [ ] Conectar e gravar uma viagem curta, com alguém dirigindo ou sem mexer no celular durante o trajeto.
- [ ] Anotar o protocolo detectado.
- [ ] Anotar os PIDs suportados.
- [ ] Ver a taxa real de leitura.
- [ ] Ler DTCs (sem limpar).
- [ ] Exportar o CSV e guardar **fora** do repositório.

Saída: lista de PIDs e taxa que definem o polling do MVP.

## MVP

- [ ] App: conexão BLE, reconexão, polling por grupos e buffer offline.
- [ ] App: envio em lote com token por aparelho.
- [ ] Servidor: ingestão, [esquema](../server/db/schema.sql) e Docker Compose.
- [ ] Servidor: tools MCP de leitura com autenticação.
- [ ] Resumo de viagem e alertas simples (crítico, atenção, preventivo).

Pronto quando uma viagem real aparecer no assistente sem exportar arquivo à mão.

## Depois

- PIDs estendidos FCA/Stellantis (exigem fonte confiável e validação no carro).
- Consulta ao vivo.
- Comparação entre viagens e tendências de longo prazo.
- [Comandos de volta](arquitetura.md#comandos-de-volta-em-aberto), se forem aprovados.
