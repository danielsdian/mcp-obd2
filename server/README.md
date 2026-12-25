# Servidor

Ainda sem código. Vai reunir, em Docker Compose:

- ingestão dos lotes do app ([formato](../docs/dados.md));
- servidor [MCP](../docs/mcp.md) somente leitura;
- PostgreSQL com o esquema em [`db/schema.sql`](db/schema.sql).

Copie `.env.example` para `.env` e preencha no próprio servidor. O `.env` não é versionado.
