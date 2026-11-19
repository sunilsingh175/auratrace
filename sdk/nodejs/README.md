# AuraTrace Node.js SDK

Automatic crash-capture client for Node.js applications.

## Installation

```bash
npm install @auratrace/node
```

## Quick start

Import the SDK during application startup:

```typescript
import "@auratrace/node";
```

The existing project documentation describes automatic handling of
`uncaughtException` and `unhandledRejection`. Configure a project-scoped
API key and optional backend endpoint using environment variables.

```dotenv
AURATRACE_API_KEY=your_project_scoped_key
AURATRACE_ENDPOINT=http://localhost:8000
```

Do not embed master or administrator keys in application code.

## Explicit configuration

The existing documentation also describes this configuration API.
Verify the export against the installed package version before using it.

```typescript
import { AuraTrace } from "@auratrace/node";

AuraTrace.init({
  apiKey: process.env.AURATRACE_API_KEY,
  endpoint: process.env.AURATRACE_ENDPOINT,
});
```

## Manual capture

Manual exception capture and request telemetry are optional features
described by the project documentation. Verify their method names
and middleware exports against the installed SDK implementation.

## Environment variables

| Variable | Description |
|---|---|
| `AURATRACE_API_KEY` | Project-scoped API key |
| `AURATRACE_ENDPOINT` | Backend endpoint override |
| `AURATRACE_SERVICE` | Optional service name; verify SDK support |
| `AURATRACE_ENV` | Optional environment name; verify SDK support |
| `AURATRACE_DISABLED` | Optional disable flag; verify SDK support |
