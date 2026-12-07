# Security

Fieldcue is UI code: it collects values and hands them to callbacks you write. It does not send requests, store credentials or handle sessions on its own. Authentication, rate limiting and validation on the server are the responsibility of your backend.

If you find a problem in the components themselves (for example a value leaking into the DOM, the URL or logs, or an input that breaks password managers in a way that weakens security), please report it privately through [GitHub security advisories](../../security/advisories/new) instead of opening a public issue.
