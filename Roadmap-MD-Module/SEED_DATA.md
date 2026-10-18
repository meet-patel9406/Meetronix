# Canonical Seed Content

Use this content to seed the authenticated user's personal roadmap. Seed only once per user and make the operation idempotent. A stable `slug` or deterministic unique key is recommended. Do not duplicate records if the seed action is repeated.

## Monthly roadmap

### Month 1 — Project 0: Python Service Foundation
- Deliverable: CLI/package that ingests CSV/JSON, validates records, transforms data and emits a report.
- Just-in-time concepts: modules/imports, functions/classes when useful, typing, exceptions, pathlib, logging, pytest, virtual environments, packaging, Git.
- Acceptance: clean environment setup; tests pass; malformed input handled; logs useful; CLI documented; no secrets committed.
- Evidence: README, tests, sample input/output, architecture note, meaningful commits.
- Career/portfolio action: inspect 20 relevant your target marketn job listings and record recurring requirements.
- Exit gate: independently add a feature, debug a failure and explain module boundaries.

### Month 2 — Project 0 extension: Data Pipeline
- Deliverable: reproducible data-quality, SQL and EDA pipeline from raw data to a decision report.
- Just-in-time concepts: NumPy/Pandas as needed, SQL joins/grouping, missingness, distributions, sampling, leakage awareness.
- Acceptance: one-command run, data-quality assertions, reproducible SQL, caveats documented.
- Evidence: data dictionary, SQL queries, EDA report, charts, tests.
- Career/portfolio action: map Python, SQL, cloud and communication requirements.
- Exit gate: explain dataset assumptions and why analysis is trustworthy.

### Month 3 — Project 1: Baseline Tabular ML API
- Deliverable: leakage-safe baseline model and typed inference API.
- Concepts: splits, preprocessing pipelines, baseline models, metrics, cross-validation, API contracts, tests.
- Acceptance: no leakage; baseline documented; held-out evaluation; schema validation; API tests; reproducible training.
- Evidence: README, model card draft, metrics table, API examples, test suite.
- Career/portfolio action: audit 30 listings for ML/data/backend requirements.
- Exit gate: explain raw data to prediction and metric selection.

### Month 4 — Project 1: Robust Release
- Deliverable: compare models, track experiments, explain model behavior, Dockerize and set up CI; deploy if feasible.
- Concepts: ensembles/boosting, thresholding/calibration if relevant, feature importance, Docker, CI.
- Acceptance: fair comparison protocol; justified model choice; tests/CI green; smoke test; failure modes documented.
- Evidence: architecture, benchmark table, CI, demo, limitations.
- Career/portfolio action: update CV with evidence rather than keywords.
- Exit gate: defend trade-offs and reproduce a release from a clean clone.

### Month 5 — Project 2: PyTorch Training System
- Deliverable: dataset/dataloader, model, training loop, checkpoints for a bounded vision or NLP task.
- Concepts: tensor shapes, autograd, loss/optimizer, batching, seeds, overfit/underfit, GPU.
- Acceptance: tiny-batch overfit check; curves; checkpoint reload; baseline; reproducible notes.
- Evidence: scripts, experiment logs, curves, run instructions.
- Career/portfolio action: check deep-learning frameworks appearing in roles.
- Exit gate: explain a training step and gradient flow.

### Month 6 — Project 2: Evaluation and Inference
- Deliverable: systematic error analysis and reliable inference interface.
- Concepts: transfer learning, Transformers if relevant, confusion/error analysis, batching, latency.
- Acceptance: held-out results, error categories, repeatable evaluation, inference tests, performance recorded.
- Evidence: model card, error report, API/batch interface, demo.
- Career/portfolio action: begin mock interviews and compare ML/software-adjacent roles.
- Exit gate: diagnose errors rather than only report a score.

### Month 7 — Project 3: RAG Baseline
- Deliverable: document ingestion, chunking, embeddings, retrieval and answers with citations.
- Concepts: embeddings, chunk strategies, vector search, top-k, context windows, prompt structure.
- Acceptance: repeatable ingestion, source citations, hand-built evaluation set, retrieval failures visible.
- Evidence: architecture, demo, eval dataset, retrieval examples.
- Career/portfolio action: review 20 GenAI job descriptions.
- Exit gate: distinguish retrieval failure from generation failure.

### Month 8 — Project 3 + Project 4: Evaluation and Tools
- Deliverable: compare RAG variants; build a bounded tool-using agent with validated outputs and permissions.
- Concepts: Recall@k, groundedness, reranking, structured outputs, retries, timeouts, prompt injection.
- Acceptance: before/after evaluation, task success rate, cost/latency, server-side permissions, adversarial tests.
- Evidence: evaluation harness, traces, failure cases, security notes, demo.
- Career/portfolio action: map role requirements to portfolio evidence.
- Exit gate: explain when an agent is unnecessary and how tool actions are constrained.

### Month 9 — Productionization
- Deliverable: standardize API, persistence, versioning, Docker, CI and operational behavior.
- Concepts: FastAPI, SQL/Postgres, migrations, background work only if justified, MLflow or equivalent, CI/CD.
- Acceptance: clean-clone run, tests, health checks, safe secrets/config, error paths, structured logs.
- Evidence: CI workflow, deployment guide, runbook, API docs.
- Career/portfolio action: research deployment expectations and backend gaps.
- Exit gate: deploy/debug a service and explain operational failures.

### Month 10 — Cloud Deployment
- Deliverable: deploy a selected service with observability, secrets and cost guardrails.
- Concepts: AWS IAM, storage, container/compute, managed DB, logs/metrics, networking basics.
- Acceptance: smoke test, no committed secrets, logs/metrics, cost estimate, rollback/redeploy steps.
- Evidence: live demo or reproducible deployment, dashboard/log captures, cost notes, runbook.
- Career/portfolio action: compare a small sample of relevant role descriptions, identify recurring engineering requirements, and map each requirement to portfolio evidence.
- Exit gate: explain architecture, security, costs and deployment trade-offs.

### Month 11 — Project 5: Flagship AI Product
- Deliverable: cohesive user-facing product with meaningful AI workflow, persistence and production controls.
- Concepts: system design, auth, migrations, security, evaluation, observability, rate limiting, cost/latency.
- Acceptance: end-to-end happy/failure paths, CI green, quality/latency/cost metrics, threat/failure notes, rollback plan.
- Evidence: polished README, demo, architecture/data flow, ADRs, test/eval reports, cost model.
- Career/portfolio action: tailor portfolio/resume and ask for feedback on evidence.
- Exit gate: reviewer can run/demo it and understand value, limitations and design choices.

### Month 12 — Interview and Application Loop
- Deliverable: stabilize projects, practice explanations, apply and iterate based on feedback.
- Concepts: DSA patterns, ML fundamentals, model/system design, behavioral stories, deployment debugging.
- Acceptance: each project has a 2-minute pitch, architecture walkthrough, metrics, limitations and reproducible instructions.
- Evidence: portfolio index, tailored resumes, interview log, application tracker.
- Career/portfolio action: apply to relevant AI/ML, applied AI, ML platform and software-adjacent roles; verify current market and migration context.
- Exit gate: demonstrate skills in interviews and improve from observed gaps.

## Portfolio projects (five flagship projects)
1. **Production Tabular ML API** — data validation, leakage-safe training, model comparison, typed API, tests, Docker/CI and deployment.
2. **PyTorch Deep Learning System** — reproducible training, checkpoints, error analysis, evaluation and inference.
3. **Enterprise RAG Platform** — ingestion, retrieval, citations, evaluation, cost/latency and deployment.
4. **Evaluated AI Agent** — bounded tools, validated outputs, permissions, retries, adversarial tests and evaluation.
5. **Flagship AI Product** — user workflow integrating AI, persistence, security, observability, deployment and documented trade-offs.

Project 0 is a foundational engineering project, not an additional flagship portfolio project.

## Initial skill categories
- Python and software engineering
- CS fundamentals and problem solving
- SQL and data engineering
- Mathematics and statistics
- Classical machine learning
- Deep learning and PyTorch
- LLMs, embeddings and RAG
- Agents and tool use
- Backend/API engineering
- Testing, CI/CD and MLOps
- Cloud and infrastructure
- Security, privacy and reliability
- System design and communication
- your target market career readiness

Seed skills as `not_started` or `learning`, not `demonstrated`. Only the user can attach evidence and demonstrate mastery.
