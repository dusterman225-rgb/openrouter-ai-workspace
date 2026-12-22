# Security baseline

- API keys must not be committed or logged.
- Frontend session key handling is temporary and not durable credential storage.
- Production deployments should authenticate users and scope API access.
- Restrict Worker CORS to the actual application origin.
- Apply rate limits and request size limits before public deployment.
- Treat browser pages and uploaded files as untrusted content.
- Do not expose Worker secrets to browser code.
