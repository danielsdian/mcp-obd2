# Regras do repositório para agentes de IA

Coletor Android (`android/`, Kotlin) e servidor (`server/`) com tools MCP sobre telemetria OBD-II. Fase atual e próximos passos: [`docs/plano.md`](docs/plano.md).

## Regras invioláveis

1. **Somente leitura no carro.** O app só envia os comandos listados em [`docs/obd2.md`](docs/obd2.md#comandos-permitidos). Mode 04, UDS e qualquer escrita exigem decisão do mantenedor.
2. **O servidor nunca envia comando OBD bruto** ao app.
3. **Sem segredos nem dados reais.** Nada de `.env`, tokens, domínios, VIN, localização ou CSV de viagem. Use `mcp.exemplo.com.br`.
4. **Minimização.** Não coletar VIN nem GPS no MVP.
5. **Medido x hipótese.** Todo insight separa o dado medido da interpretação.
6. **Não invente** PIDs, fórmulas, UUIDs ou endpoints: o que não foi medido ou documentado fica como "a verificar".

Commits sem `Signed-off-by` em nome do mantenedor: a assinatura é dele.

Licença AGPL-3.0, com licenciamento duplo previsto: não copie código de terceiros e só adicione dependência cuja licença permita isso.
