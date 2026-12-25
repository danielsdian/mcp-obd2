# 0001: read-only access through a command allow-list

Status: accepted.

## Context

The same adapter that reads data can clear trouble codes or write to modules.

## Decision

The app sends only the commands in a fixed allow-list: a few adapter setup commands and OBD modes 01, 02, 03, 07 and 0A. The server never sends raw commands.

## Consequences

Mode 04, UDS and manufacturer requests need a new decision. Mode 09 (VIN) is left out to minimize data.
