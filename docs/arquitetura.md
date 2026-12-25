# Arquitetura

## Componentes

| Componente | Responsabilidade |
| :---- | :---- |
| Adaptador BLE (Vgate iCar Pro) | Traduz comandos estilo ELM327 para o barramento do carro |
| App Android | Conecta, faz polling, grava em buffer local e envia em lote |
| Ingestão | Autentica o aparelho, valida e grava os lotes |
| PostgreSQL | Histórico de viagens, amostras e DTCs |
| Servidor MCP | Consultas somente leitura sobre o histórico |

## Fluxo

1. O app detecta o adaptador e abre uma sessão (viagem).
2. Lê os PIDs suportados e os DTCs, depois faz polling por grupos.
3. Tudo é gravado primeiro no banco local do celular.
4. Com rede, envia lotes durante ou depois da viagem. O reenvio é seguro (idempotente).
5. O assistente consulta o histórico pelas tools MCP.

## Decisões e trade-offs

| Tema | Escolha no MVP | Alternativa e por que ficou para depois |
| :---- | :---- | :---- |
| Ponte | App Kotlin nativo | Híbrido (Flutter/React Native): BLE em segundo plano depende mais de plugins |
| Transporte | HTTPS em lote | WebSocket/MQTT: só compensa para consulta ao vivo |
| Destino | Container na VPS | Relay local no celular: sem histórico central e sem MCP remoto |
| Sentido | Carro → servidor | Comandos de volta: [em aberto](#comandos-de-volta-em-aberto) |
| Linguagem do servidor | TypeScript (proposta) | Avaliar reaproveitar `@danielsdian/mcp-core` (**a verificar**) |

## Componentes no Android

- Serviço em primeiro plano do tipo `connectedDevice`, com notificação permanente.
- Permissões previstas: `BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_CONNECTED_DEVICE`, `POST_NOTIFICATIONS`, `INTERNET`.
- `CompanionDeviceManager` para iniciar a coleta quando o adaptador aparecer (**a verificar** no One UI).
- Room para o buffer offline e WorkManager para o envio.
- Ajuste de bateria do One UI para o app não ser encerrado (**a verificar**).

## Comandos de volta (em aberto)

Ideia em avaliação, fora do MVP. Proposta:

- Servidor → app: apenas pedidos de alto nível (sincronizar agora, reler DTCs, mudar intervalo).
- App → carro: nenhum comando de escrita. A única exceção a avaliar é limpar DTCs (Mode 04), com confirmação no próprio celular e carro parado.
