# Segurança e privacidade

## Carro

- Somente leitura, com [lista de comandos permitidos](obd2.md#comandos-permitidos) no app.
- Sem UDS e sem comando bruto vindo do servidor.
- Se o Mode 04 for adotado: confirmação explícita no celular, carro parado (velocidade e rotação em zero) e DTCs salvos antes. Limpar apaga o freeze frame e os monitores de prontidão.

## Trânsito

Nada exige tocar ou olhar o celular em movimento. Alertas detalhados ficam para depois da viagem.

## Servidor

- TLS no proxy reverso.
- Ingestão: um token por aparelho, revogável; o banco guarda só o hash. Essa rota não pode depender de login em navegador.
- MCP: autenticação obrigatória. Usar o SSO existente (Authelia) como provedor OAuth para o conector do Claude está **a verificar**.
- PostgreSQL sem porta exposta.
- Papel de banco somente leitura para o servidor MCP.

## Dados

- Sem VIN e sem GPS no MVP.
- No celular, token protegido pelo Android Keystore.
- Nenhum CSV, dump ou token no repositório.
