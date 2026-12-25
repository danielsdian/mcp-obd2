# Adaptadores, PIDs e polling

Veículo de referência: Jeep Renegade 1.8 2015/2016 automático.

## Adaptadores

| Adaptador | Uso | A verificar |
| :---- | :---- | :---- |
| Vgate iCar Pro BLE 4.0 | Principal | UUIDs de serviço e característica GATT (ex.: com nRF Connect), taxa real, modo de repouso |
| Engie (branco) | Reserva | Se responde a comandos ELM327 fora do app original |

Em BLE o app conecta direto por GATT, normalmente sem parear nas configurações do Android.

O adaptador pode continuar energizado com o carro desligado. Até medir o consumo, retire-o se o carro for ficar parado por dias.

## PIDs padrão (Mode 01, SAE J1979)

`A` e `B` são os bytes de dados da resposta. Nem todo PID é suportado pela ECU: o app lê os mapas de suporte (`0100`, `0120`, `0140`) antes.

| PID | Grandeza | Fórmula | Unidade | Grupo |
| :---- | :---- | :---- | :---- | :---- |
| `04` | Carga calculada | A × 100 / 255 | % | rápido |
| `0C` | Rotação | (256A + B) / 4 | rpm | rápido |
| `0D` | Velocidade | A | km/h | rápido |
| `11` | Borboleta | A × 100 / 255 | % | rápido |
| `06` | Fuel trim curto, banco 1 | A × 100 / 128 − 100 | % | médio |
| `07` | Fuel trim longo, banco 1 | A × 100 / 128 − 100 | % | médio |
| `0B` | Pressão no coletor | A | kPa | médio |
| `0E` | Avanço de ignição | A / 2 − 64 | ° | médio |
| `10` | Fluxo de ar (MAF) | (256A + B) / 100 | g/s | médio |
| `42` | Tensão do módulo | (256A + B) / 1000 | V | médio |
| `05` | Temperatura do arrefecimento | A − 40 | °C | lento |
| `0F` | Temperatura do ar de admissão | A − 40 | °C | lento |
| `2F` | Nível de combustível | A × 100 / 255 | % | lento |
| `46` | Temperatura ambiente | A − 40 | °C | lento |
| `52` | Etanol no combustível | A × 100 / 255 | % | lento |
| `5C` | Temperatura do óleo | A − 40 | °C | lento |

Intervalos iniciais, a ajustar pela Fase 0: rápido 1 s, médio 5 s, lento 30 s.

DTCs: Mode `03` (armazenados), `07` (pendentes) e `0A` (permanentes), no início e no fim da sessão. Estado da luz de anomalia pelo PID `01`. Freeze frame pelo Mode `02`.

`ATRV` devolve a tensão medida pelo próprio adaptador na porta, útil quando o PID `42` não existe.

## Comandos permitidos

O app trabalha com lista de permissão. Qualquer outro comando é recusado.

- Adaptador: `ATZ`, `ATI`, `ATE0`, `ATL0`, `ATS0`, `ATH0`, `ATAT1`, `ATSP0`, `ATDPN`, `ATRV`.
- Carro: modes `01`, `02`, `03`, `07` e `0A`.

O Mode `09` (que inclui o VIN) e o Mode `04` (limpa DTCs) ficam fora do MVP.

## Reconexão e falhas

- Queda de BLE: tentar de novo com intervalo crescente, mantendo a mesma sessão por alguns minutos.
- `NO DATA` repetido em um PID: retirar do polling naquela sessão.
- Sem resposta do carro (ignição desligada): encerrar a sessão.
- Sem rede: manter no buffer e enviar depois.

## PIDs do fabricante

Câmbio, temperaturas e contadores específicos da FCA/Stellantis usam requisições fora do padrão. Só entram com fonte confiável, somente leitura e validados no carro.
