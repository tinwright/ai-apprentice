# Vocabularies

The reference vocabulary is what the team's words get mapped onto: the terms the rest of the field uses, each with a source a newcomer can read. Pick the one that fits the subject best; for a subject that spans two (an agent with its own CI), pick the one most of the page is about and borrow terms from the other with their sources.

Each entry is a starting term list, not a limit: the web lane verifies each term, and the page keeps only the terms this subject has or conspicuously lacks. Prefer the sources listed; a definition from a random blog is weaker evidence than one from the standard or the maintainers' docs.

## AI agents

- **Terms**: agent vs workflow; augmented LLM; workflow patterns (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer); lead agent and subagents; tools and the agent-computer interface; token-efficient tool responses; context engineering, context rot, just-in-time context, compaction, structured note-taking, memory; session state vs cross-session memory; skills and progressive disclosure; MCP; stopping conditions and budgets; human-in-the-loop checkpoints; guardrails (input and output classifiers, prompt-injection defences); evals (suite, task, trial, transcript, grader, rubric, regression vs capability evals, pass@k); the agent loop (gather context, take action, verify work); harness; long-running and scheduled sessions; autonomy levels.
- **Sources**: anthropic.com/engineering, docs.claude.com, claude.com/blog, modelcontextprotocol.io.

## CI/CD and delivery

- **Terms**: continuous integration, continuous delivery vs deployment, deployment pipeline, build once, trunk-based development, merge queue, required checks, flaky test, test pyramid, environments and promotion, feature flags, canary and blue-green, rollback vs roll forward, DORA metrics (deployment frequency, lead time for changes, change failure rate, failed deployment recovery time), supply-chain provenance (SLSA).
- **Sources**: dora.dev, martinfowler.com, continuousdelivery.com, docs.github.com (Actions, merge queue, environments), slsa.dev.

## Domain-heavy services

- **Terms**: ubiquitous language, bounded context, context map, entity, value object, aggregate, aggregate root, repository, domain service, domain event, anti-corruption layer, shared kernel, core vs supporting vs generic subdomain.
- **Sources**: martinfowler.com/bliki, domainlanguage.com, the DDD reference (Evans).

## Distributed systems and backends

- **Terms**: idempotency, at-least-once vs exactly-once delivery, outbox, saga, event sourcing, CQRS, backpressure, retries with backoff and jitter, circuit breaker, timeouts and deadlines, consistency models, partitioning, replication, leader election, SLI/SLO/error budget.
- **Sources**: microservices.io, martinfowler.com, sre.google (the SRE books), aws.amazon.com/builders-library.

## Web front ends

- **Terms**: rendering strategies (CSR, SSR, SSG, streaming, hydration, islands), routing, state (server state vs client state), design system and tokens, component library, accessibility (WCAG levels), Core Web Vitals, bundling and code splitting, micro-frontends.
- **Sources**: web.dev, developer.mozilla.org, w3.org/WAI, the framework's own docs.

## Data pipelines

- **Terms**: batch vs streaming, ELT vs ETL, source, sink, DAG, idempotent and incremental models, event time vs processing time, watermark, windowing, late data, schema evolution, data contract, lineage, freshness and quality tests, medallion layers.
- **Sources**: docs.getdbt.com, beam.apache.org (programming guide), the orchestrator's own docs.

## Shells, compilers and language tools

- **Terms**: lexer, tokens, parser, grammar, AST, expansion stages (for shells: alias, brace, parameter, command and arithmetic substitution, word splitting, globbing), evaluation, builtins vs external commands, job control, the REPL loop, line editor, completion system, modules or plugins, emulation modes, POSIX conformance.
- **Sources**: the POSIX standard (pubs.opengroup.org), the tool's own manual, the language spec.

## Anything else

Name the field's canonical reference: its standard (RFCs, ISO, W3C, POSIX), its defining book, or the maintainers' docs of the platform it is built on. Draft 15-30 terms from it, show them with the profile in step 1, and record the choice in `vocabulary` and `vocabularySources`. Unattended runs never pick a new vocabulary; they keep the page's.
