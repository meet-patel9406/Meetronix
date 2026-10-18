// Canonical Seed Data for AI/ML Engineering OS
// Corresponds to SEED_DATA.md and PRODUCT_SPEC.md

export const CANONICAL_PROJECTS = [
    {
        id: 'proj-0',
        slug: 'project-0',
        name: 'Project 0: Python Service Foundation',
        project_type: 'foundation',
        summary: 'Clean CLI/service package with tests, packaging, data validation, and reproducible pipelines.',
        problem_statement: 'Build a production-grade Python package that ingests CSV/JSON, validates records, transforms data, and generates decision reports with zero committed secrets and complete test coverage.',
        target_user: 'Engineers needing a resilient, modular data ingestion & transformation CLI.',
        scope: ['Clean CLI & package architecture', 'Input schema validation with pydantic/dataclasses', 'Reproducible SQL and EDA pipeline', 'Automated pytest suite'],
        non_goals: ['Complex deep learning models', 'Over-engineered distributed microservices'],
        status: 'in_progress',
        priority: 'high',
        start_date: '2025-01-01',
        target_date: '2025-02-28',
        repository_url: 'https://github.com/YourloveMeet/python-service-foundation',
        demo_url: '',
        architecture_url: '',
        metrics: { test_coverage: '94%', malformed_error_rate: '0%' },
        risks: ['Edge case parsing errors on corrupted CSV rows'],
        reflection: 'Establishing strict testing and typing early prevents downstream pipeline issues in ML training.',
        sort_order: 0
    },
    {
        id: 'proj-1',
        slug: 'project-1',
        name: 'Project 1: Production Tabular ML API',
        project_type: 'portfolio',
        summary: 'Leakage-safe baseline model and typed inference API with Docker, CI, and evaluation cards.',
        problem_statement: 'End-to-end tabular predictive service with rigorous cross-validation, feature importance explainability, and sub-50ms inference latency.',
        target_user: 'Business operations and API clients requiring low-latency risk scores.',
        scope: ['Leakage-free preprocessing pipelines', 'Ensembles (XGBoost/LightGBM)', 'FastAPI typed inference endpoint', 'Docker containerization and GitHub Actions CI'],
        non_goals: ['Unstructured data processing'],
        status: 'not_started',
        priority: 'high',
        start_date: '2025-03-01',
        target_date: '2025-04-30',
        repository_url: '',
        demo_url: '',
        architecture_url: '',
        metrics: { target_auc: '0.88+', latency_p95: '<45ms' },
        risks: ['Data drift over time', 'Silent schema changes in inference requests'],
        reflection: '',
        sort_order: 1
    },
    {
        id: 'proj-2',
        slug: 'project-2',
        name: 'Project 2: PyTorch Deep Learning System',
        project_type: 'portfolio',
        summary: 'Reproducible PyTorch training loop, checkpointing, systematic error analysis, and batch inference.',
        problem_statement: 'Train, evaluate, and deploy a vision or NLP deep learning model with explicit loss convergence, gradient tracking, and fine-grained error taxonomy.',
        target_user: 'Downstream applications requiring domain-specific perceptual classification or embeddings.',
        scope: ['Custom PyTorch Dataset/DataLoader', 'Training loop with validation checkpointing', 'Confusion matrix and error diagnostics', 'Transfer learning / Transformer fine-tuning'],
        non_goals: ['Pre-training foundational 70B models from scratch'],
        status: 'not_started',
        priority: 'normal',
        start_date: '2025-05-01',
        target_date: '2025-06-30',
        repository_url: '',
        demo_url: '',
        architecture_url: '',
        metrics: { macro_f1: '0.85+', training_reproducibility: '100%' },
        risks: ['GPU out-of-memory errors', 'Vanishing/exploding gradients during fine-tuning'],
        reflection: '',
        sort_order: 2
    },
    {
        id: 'proj-3',
        slug: 'project-3',
        name: 'Project 3: Enterprise RAG Platform',
        project_type: 'portfolio',
        summary: 'Document chunking, vector search, top-k retrieval, citations, groundedness eval, and latency guardrails.',
        problem_statement: 'Enterprise knowledge retrieval system that answers user queries with verifiable citations, avoiding hallucinations and distinguishing retrieval failure from generation failure.',
        target_user: 'Internal knowledge workers searching complex technical manuals and compliance documents.',
        scope: ['Document ingestion & chunking strategies', 'Vector embeddings & hybrid search', 'Context window management & structured outputs', 'Automated evaluation harness for Recall@k & groundedness'],
        non_goals: ['Open-domain unconstrained chat without source docs'],
        status: 'not_started',
        priority: 'high',
        start_date: '2025-07-01',
        target_date: '2025-08-31',
        repository_url: '',
        demo_url: '',
        architecture_url: '',
        metrics: { groundedness_score: '0.92+', recall_at_5: '0.89' },
        risks: ['Context saturation', 'Adversarial prompt injection in uploaded PDFs'],
        reflection: '',
        sort_order: 3
    },
    {
        id: 'proj-4',
        slug: 'project-4',
        name: 'Project 4: Evaluated AI Agent',
        project_type: 'portfolio',
        summary: 'Bounded tool-using agent with structured validation, permission scoping, retries, and eval harnesses.',
        problem_statement: 'Autonomous task execution agent constrained by strict permissions, idempotent tool executions, step budgets, and deterministic evaluation against adversarial test cases.',
        target_user: 'Automation pipelines requiring multi-step reasoning and external API operations.',
        scope: ['Deterministic tool calling schema', 'Server-side permission barriers & sandboxes', 'Task success rate tracking & loop detection', 'Adversarial & jailbreak resistance tests'],
        non_goals: ['Unsupervised destructive write actions to production databases'],
        status: 'not_started',
        priority: 'normal',
        start_date: '2025-08-15',
        target_date: '2025-09-30',
        repository_url: '',
        demo_url: '',
        architecture_url: '',
        metrics: { task_completion_rate: '88%', false_action_rate: '0%' },
        risks: ['Infinite execution loops on ambiguous requests', 'Exceeding token budget'],
        reflection: '',
        sort_order: 4
    },
    {
        id: 'proj-5',
        slug: 'project-5',
        name: 'Project 5: Flagship AI Product',
        project_type: 'portfolio',
        summary: 'Cohesive end-to-end web product integrating AI inference, persistence, security, CI/CD, and cost metrics.',
        problem_statement: 'A complete, production-grade cloud-deployed digital product combining custom AI workflows, authentication, database migrations, rate limiting, and observability.',
        target_user: 'High-volume end users solving complex real-world workflows.',
        scope: ['Full-stack application architecture', 'Observability (Prometheus/OpenTelemetry)', 'Cost & token accounting guardrails', 'Comprehensive architectural decision records (ADRs)'],
        non_goals: ['Disposable hackathon prototypes without test coverage or runbooks'],
        status: 'not_started',
        priority: 'critical',
        start_date: '2025-10-01',
        target_date: '2025-11-30',
        repository_url: '',
        demo_url: '',
        architecture_url: '',
        metrics: { uptime_target: '99.9%', cost_per_session: '<$0.02' },
        risks: ['Third-party model API downtime', 'Concurrency spikes under sudden traffic'],
        reflection: '',
        sort_order: 5
    }
];

export const CANONICAL_MONTHS = [
    {
        id: 'month-1',
        month_number: 1,
        title: 'Project 0: Python Service Foundation',
        objective: 'Master modular Python, typing, pytest, clean CLI design, and packaging.',
        project_slugs: ['project-0'],
        deliverables: [
            'CLI/package ingesting CSV/JSON with schema validation',
            'Full test suite using pytest with edge-case tests',
            'Clean README with runbook and architecture notes'
        ],
        just_in_time_concepts: [
            'Modules & packages', 'Type hints & pydantic', 'pathlib & file operations',
            'Structured logging', 'pytest fixtures & mocks', 'Virtual environments & uv/poetry'
        ],
        acceptance_criteria: [
            'Clean environment setup runs in one command',
            'All tests pass with >85% coverage',
            'Malformed records handled with explicit errors',
            'No hardcoded paths or secrets committed'
        ],
        evidence_to_publish: [
            'GitHub repository with clear documentation',
            'Test coverage report badge',
            'Sample input/output run examples'
        ],
        career_portfolio_action: 'Audit 20 relevant AI/ML job listings and record recurring production requirements.',
        exit_gate: 'Independently add a feature, debug a simulated failure, and clearly explain module boundaries.',
        status: 'in_progress',
        sort_order: 1
    },
    {
        id: 'month-2',
        month_number: 2,
        title: 'Project 0 Extension: Data Pipeline & EDA',
        objective: 'Build reproducible data-quality assertions, SQL grouping, and exploratory data analysis pipelines.',
        project_slugs: ['project-0'],
        deliverables: [
            'One-command data-quality & transformation pipeline',
            'Reproducible SQL queries and data dictionary',
            'Comprehensive EDA notebook with statistical caveats'
        ],
        just_in_time_concepts: [
            'NumPy/Pandas vectorized math', 'SQL joins, CTEs, and window functions',
            'Data distributions & missingness patterns', 'Leakage awareness in feature engineering'
        ],
        acceptance_criteria: [
            'One-command script execution from clean data clone',
            'Automated schema assertions verify inputs',
            'Caveats and distribution anomalies explicitly documented'
        ],
        evidence_to_publish: [
            'Data dictionary Markdown', 'SQL analysis script repository', 'EDA decision report with visual charts'
        ],
        career_portfolio_action: 'Map Python, SQL, cloud, and communication expectations across target listings.',
        exit_gate: 'Explain dataset assumptions and defend why the analysis is trustworthy and leakage-safe.',
        status: 'not_started',
        sort_order: 2
    },
    {
        id: 'month-3',
        month_number: 3,
        title: 'Project 1: Baseline Tabular ML API',
        objective: 'Develop a leakage-free ML training pipeline and typed inference endpoint.',
        project_slugs: ['project-1'],
        deliverables: [
            'Baseline model trained with stratified split & cross-validation',
            'FastAPI endpoint with Pydantic request/response validation',
            'Model card documenting training methodology and metrics'
        ],
        just_in_time_concepts: [
            'scikit-learn Pipelines', 'Cross-validation & train/test isolation',
            'Classification metrics (Precision, Recall, ROC-AUC, F1)', 'FastAPI & ASGI lifecycle'
        ],
        acceptance_criteria: [
            'Zero data leakage between train and test splits',
            'Baseline performance beats heuristic benchmark',
            'Inference API includes input schema validation and error responses'
        ],
        evidence_to_publish: [
            'Model Card draft', 'API endpoint curl examples', 'Reproducible training script'
        ],
        career_portfolio_action: 'Audit 30 listings for ML/backend requirements and note deployment patterns.',
        exit_gate: 'Walk through end-to-end data flow from raw row to prediction and defend metric choice.',
        status: 'not_started',
        sort_order: 3
    },
    {
        id: 'month-4',
        month_number: 4,
        title: 'Project 1: Robust Release & Containerization',
        objective: 'Model comparison, feature importance, Docker containerization, and automated CI pipelines.',
        project_slugs: ['project-1'],
        deliverables: [
            'Model benchmark comparison (Logistic Regression vs LightGBM/XGBoost)',
            'Containerized Docker image with health checks',
            'GitHub Actions workflow running lint, tests, and build'
        ],
        just_in_time_concepts: [
            'Gradient boosting & tree ensembles', 'SHAP feature importance',
            'Docker multi-stage builds', 'GitHub Actions CI workflows'
        ],
        acceptance_criteria: [
            'Statistically justified model selection',
            'Container builds cleanly without dev dependencies',
            'Automated CI runs green on pull requests'
        ],
        evidence_to_publish: [
            'Benchmark comparison table', 'Dockerfile & CI workflow files', 'Live deployment or video demo'
        ],
        career_portfolio_action: 'Update CV with verified project metrics rather than vague skill keywords.',
        exit_gate: 'Defend model trade-offs and reproduce a working container release from a clean clone.',
        status: 'not_started',
        sort_order: 4
    },
    {
        id: 'month-5',
        month_number: 5,
        title: 'Project 2: PyTorch Deep Learning System',
        objective: 'Construct custom PyTorch datasets, model architectures, and checkpointed training loops.',
        project_slugs: ['project-2'],
        deliverables: [
            'Custom Dataset and DataLoader with augmentation/tokenization',
            'PyTorch training loop with validation checks & learning rate scheduling',
            'Model checkpoint saving and reload routines'
        ],
        just_in_time_concepts: [
            'Tensors, autograd, and computational graphs', 'Loss functions and AdamW optimizers',
            'Overfitting single batch sanity check', 'GPU memory management & CUDA'
        ],
        acceptance_criteria: [
            'Single-batch overfit sanity test passes 100%',
            'Loss and validation curves logged consistently',
            'Checkpoints reload cleanly and reproduce exact inference'
        ],
        evidence_to_publish: [
            'Training script repository', 'Loss curve plots and experiment notes'
        ],
        career_portfolio_action: 'Inspect deep learning framework requirements across target roles.',
        exit_gate: 'Explain every line of the PyTorch training step and forward/backward gradient flow.',
        status: 'not_started',
        sort_order: 5
    },
    {
        id: 'month-6',
        month_number: 6,
        title: 'Project 2: Evaluation & Inference Interface',
        objective: 'Perform systematic error analysis, transfer learning, and optimize inference latency.',
        project_slugs: ['project-2'],
        deliverables: [
            'Fine-grained error taxonomy report and confusion matrix analysis',
            'Optimized batch inference interface (ONNX or TorchScript optional)',
            'Completed Model Card with failure boundaries'
        ],
        just_in_time_concepts: [
            'Transfer learning & pretrained backbones', 'Error analysis methodologies',
            'Inference latency benchmarks', 'Model cards & ethical considerations'
        ],
        acceptance_criteria: [
            'Error categories grouped by actionable failure modes',
            'Inference latency profiled under concurrent requests',
            'Clear documentation of where the model should not be used'
        ],
        evidence_to_publish: [
            'Comprehensive error analysis writeup', 'Model Card', 'Interactive inference demo'
        ],
        career_portfolio_action: 'Conduct mock interviews focused on deep learning debugging.',
        exit_gate: 'Diagnose why a model failed on specific examples rather than just quoting an aggregate F1 score.',
        status: 'not_started',
        sort_order: 6
    },
    {
        id: 'month-7',
        month_number: 7,
        title: 'Project 3: Enterprise RAG Baseline',
        objective: 'Implement document ingestion, chunking, dense vector retrieval, and ground truth citations.',
        project_slugs: ['project-3'],
        deliverables: [
            'Document parser and chunking pipeline',
            'Vector search database integration with hybrid keyword/vector retrieval',
            'LLM prompt pipeline returning answers with inline source citations'
        ],
        just_in_time_concepts: [
            'Chunk size vs overlap trade-offs', 'Vector embeddings & distance metrics',
            'Vector stores (pgvector / Chroma / Qdrant)', 'Prompt engineering with strict system instructions'
        ],
        acceptance_criteria: [
            '100% of answers cite specific source chunks',
            'Hand-curated evaluation dataset with 25 diverse queries',
            'Retrieval failures clearly isolated from generation failures'
        ],
        evidence_to_publish: [
            'Architecture diagram', 'Evaluation dataset & retrieval examples', 'Demo repository'
        ],
        career_portfolio_action: 'Review 20 GenAI / Applied AI engineer job descriptions.',
        exit_gate: 'Clearly distinguish a retrieval failure from a LLM hallucination/generation failure.',
        status: 'not_started',
        sort_order: 7
    },
    {
        id: 'month-8',
        month_number: 8,
        title: 'Project 3 + Project 4: RAG Eval & Evaluated AI Agent',
        objective: 'Build reranked RAG evaluation and construct a bounded, tool-using AI agent with safety sandboxes.',
        project_slugs: ['project-3', 'project-4'],
        deliverables: [
            'Before/after RAG evaluation using Ragas or custom groundedness metrics',
            'Bounded agent using structured function calls with permission boundaries',
            'Adversarial test harness testing malicious inputs and tool failures'
        ],
        just_in_time_concepts: [
            'Recall@k, MRR, and groundedness metrics', 'Rerankers (e.g. Cohere / BGE)',
            'Agent loop architecture & state machines', 'Prompt injection defenses & input sanitization'
        ],
        acceptance_criteria: [
            'Demonstrated quantitative improvement from reranking',
            'Agent cannot execute disallowed or destructive actions',
            'Loop limits and token budgets strictly enforced'
        ],
        evidence_to_publish: [
            'Evaluation benchmark report', 'Execution traces of agent reasoning', 'Adversarial security writeup'
        ],
        career_portfolio_action: 'Map portfolio evidence against AI Agent engineering requirements.',
        exit_gate: 'Explain when an agent is unnecessary and how tool permissions are enforced server-side.',
        status: 'not_started',
        sort_order: 8
    },
    {
        id: 'month-9',
        month_number: 9,
        title: 'Productionization & Reliability',
        objective: 'Standardize APIs, database migrations, background jobs, structured logging, and MLOps tracking.',
        project_slugs: ['project-1', 'project-3', 'project-4'],
        deliverables: [
            'PostgreSQL database migrations using Alembic or Supabase',
            'Centralized experiment tracking with MLflow or Weights & Biases',
            'Standardized operational runbook and health endpoints'
        ],
        just_in_time_concepts: [
            'SQL migrations & schema versioning', 'Structured JSON logging (correlation IDs)',
            'Background workers & queues', 'Health checks (liveness vs readiness)'
        ],
        acceptance_criteria: [
            'Zero manual database interventions required during deploy',
            'Correlation IDs present across all service logs',
            'Runbook details recovery from upstream LLM outages'
        ],
        evidence_to_publish: [
            'Operational runbook Markdown', 'Migration scripts', 'CI/CD pipeline configuration'
        ],
        career_portfolio_action: 'Research cloud deployment patterns and backend expectations.',
        exit_gate: 'Deploy and debug a live service error using only logs and correlation metrics.',
        status: 'not_started',
        sort_order: 9
    },
    {
        id: 'month-10',
        month_number: 10,
        title: 'Cloud Deployment & Cost Guardrails',
        objective: 'Deploy selected service to AWS/GCP with observability, secrets management, and cost limits.',
        project_slugs: ['project-1', 'project-3'],
        deliverables: [
            'Live cloud deployment with TLS and managed database',
            'Grafana/CloudWatch dashboards for latency and token spend',
            'Cost budgeting guardrails with automated alerts'
        ],
        just_in_time_concepts: [
            'Cloud IAM least-privilege policies', 'Container hosting (ECS/Fargate/Cloud Run)',
            'Secrets management (Parameter Store/Vault)', 'Cost modeling for LLM tokens'
        ],
        acceptance_criteria: [
            'Live service passes public smoke tests',
            'Zero secrets committed in Git or container layers',
            'Alert triggers if daily spend exceeds budget'
        ],
        evidence_to_publish: [
            'Live demo link', 'Dashboard screenshots with latency/token metrics', 'Cost breakdown report'
        ],
        career_portfolio_action: 'Audit target engineering job postings and align resume bullet points.',
        exit_gate: 'Defend architecture, security posture, monthly cost model, and deployment trade-offs.',
        status: 'not_started',
        sort_order: 10
    },
    {
        id: 'month-11',
        month_number: 11,
        title: 'Project 5: Flagship AI Product',
        objective: 'Build a comprehensive, user-facing AI product integrating multi-step workflows, auth, and reliability.',
        project_slugs: ['project-5'],
        deliverables: [
            'End-to-end full stack web application with authentication',
            'Complex AI workflow (RAG + Agents + Real-time streaming)',
            'Architectural Decision Records (ADRs) and user documentation'
        ],
        just_in_time_concepts: [
            'System design for asynchronous AI streams', 'User authentication & tenant isolation',
            'Rate limiting & token metering', 'ADR documentation format'
        ],
        acceptance_criteria: [
            'Happy path and failure paths tested with automated integration suite',
            'Graceful degradation when AI providers experience high latency',
            'Comprehensive user and engineering documentation'
        ],
        evidence_to_publish: [
            'Live production product', 'Polished GitHub repository', 'Architecture diagrams & ADRs'
        ],
        career_portfolio_action: 'Request portfolio code reviews from senior engineers and incorporate feedback.',
        exit_gate: 'An external reviewer can run the product, inspect the code, and understand all design decisions.',
        status: 'not_started',
        sort_order: 11
    },
    {
        id: 'month-12',
        month_number: 12,
        title: 'Interview Loop & Portfolio Polish',
        objective: 'Refine portfolio explanations, rehearse system design, track applications, and iterate on feedback.',
        project_slugs: ['project-1', 'project-2', 'project-3', 'project-4', 'project-5'],
        deliverables: [
            'Curated portfolio index showcasing 5 projects with metrics',
            'Targeted resume tailored to specific engineering roles',
            'Active application tracker with interview feedback logs'
        ],
        just_in_time_concepts: [
            'System design walkthrough techniques', 'Behavioral STAR stories based on real blockers',
            'Live debugging communication', 'Offer negotiation and market evaluation'
        ],
        acceptance_criteria: [
            '2-minute elevator pitch and 15-minute deep-dive prepared for each project',
            'Application tracker actively updated with recurring feedback patterns',
            'Every portfolio claim backed by verifiable repository code'
        ],
        evidence_to_publish: [
            'Live portfolio index', 'Public engineering case studies'
        ],
        career_portfolio_action: 'Apply actively to target roles with customized evidence submissions.',
        exit_gate: 'Defend any engineering decision across all 5 projects under live technical inquiry.',
        status: 'not_started',
        sort_order: 12
    }
];

export const CANONICAL_SKILLS = [
    {
        id: 'skill-1',
        slug: 'python-engineering',
        name: 'Modular Python & Packaging',
        category: 'Python and software engineering',
        description: 'Writing maintainable, typed, modular Python packages with clean imports and CLI interfaces.',
        relevance: 'Essential foundation for production ML services.',
        status: 'learning',
        confidence_note: 'Comfortable with typing and project structures.',
        next_practice_action: 'Build standalone CLI with custom Click/Typer subcommands.',
        sort_order: 1
    },
    {
        id: 'skill-2',
        slug: 'pytest-testing',
        name: 'Unit & Integration Testing (pytest)',
        category: 'Testing, CI/CD and MLOps',
        description: 'Mocking, fixtures, test parametrization, and edge-case verification for reliable pipelines.',
        relevance: 'Prevents regressions and validates machine learning pipelines.',
        status: 'learning',
        confidence_note: 'Can write basic tests; practicing fixtures.',
        next_practice_action: 'Write edge-case tests for corrupted JSON inputs.',
        sort_order: 2
    },
    {
        id: 'skill-3',
        slug: 'sql-data-pipelines',
        name: 'SQL & Data Transformations',
        category: 'SQL and data engineering',
        description: 'Writing performant SQL joins, window functions, and reproducible schema transformations.',
        relevance: 'Core data engineering requirement across almost all AI/ML jobs.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Write complex window queries on raw transaction datasets.',
        sort_order: 3
    },
    {
        id: 'skill-4',
        slug: 'tabular-ml-pipelines',
        name: 'Leakage-Safe ML Pipelines',
        category: 'Classical machine learning',
        description: 'Building scikit-learn Pipelines, cross-validation splits, and avoiding target leakage.',
        relevance: 'Critical for trustworthy tabular models.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Implement cross-validation with custom preprocessing transformers.',
        sort_order: 4
    },
    {
        id: 'skill-5',
        slug: 'fastapi-backend',
        name: 'FastAPI Inference Endpoints',
        category: 'Backend/API engineering',
        description: 'Building async, typed REST APIs with Pydantic validation and error handling.',
        relevance: 'The industry standard for serving Python-based ML models.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Wrap an ML model in a FastAPI endpoint with latency logging.',
        sort_order: 5
    },
    {
        id: 'skill-6',
        slug: 'docker-containerization',
        name: 'Docker & Multi-Stage Builds',
        category: 'Testing, CI/CD and MLOps',
        description: 'Creating lightweight, secure container images for ML models and API services.',
        relevance: 'Ensures reproducible deployments across dev, CI, and cloud.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Dockerize a FastAPI application with non-root security user.',
        sort_order: 6
    },
    {
        id: 'skill-7',
        slug: 'pytorch-fundamentals',
        name: 'PyTorch Training & Autograd',
        category: 'Deep learning and PyTorch',
        description: 'Writing explicit training loops, tensor operations, optimizer scheduling, and checkpointing.',
        relevance: 'Fundamental deep learning framework required for advanced AI.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Train a CNN or Transformer classifier from scratch on mini-dataset.',
        sort_order: 7
    },
    {
        id: 'skill-8',
        slug: 'rag-vector-search',
        name: 'RAG & Vector Retrieval',
        category: 'LLMs, embeddings and RAG',
        description: 'Chunking strategies, embedding distance search, and citation injection.',
        relevance: 'High demand for enterprise generative AI systems.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Build a document chunking and vector retrieval benchmark.',
        sort_order: 8
    },
    {
        id: 'skill-9',
        slug: 'ai-agents-tool-use',
        name: 'AI Agents & Function Calling',
        category: 'Agents and tool use',
        description: 'Structured tool calling, permission sandboxes, loop boundaries, and error recovery.',
        relevance: 'Key architecture for autonomous workflows.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Implement an agent with strict schema-validated read-only tools.',
        sort_order: 9
    },
    {
        id: 'skill-10',
        slug: 'cloud-observability',
        name: 'Cloud Observability & Cost Modeling',
        category: 'Cloud and infrastructure',
        description: 'Logging, latency metrics, token consumption tracking, and budgeting guardrails.',
        relevance: 'Differentiates junior demo builders from production engineers.',
        status: 'not_started',
        confidence_note: '',
        next_practice_action: 'Instrument an API with Prometheus metrics and cost tracking.',
        sort_order: 10
    }
];

export const INITIAL_TASKS = [
    {
        id: 'task-1',
        title: 'Define pydantic schemas for CSV ingestion',
        description: 'Create strict data model validation to reject malformed records with explicit descriptive errors.',
        status: 'in_progress',
        priority: 'high',
        due_date: '2025-01-15',
        estimate_minutes: 90,
        tags: ['python', 'validation', 'project-0'],
        milestone_id: 'month-1',
        project_id: 'proj-0',
        blocker_note: ''
    },
    {
        id: 'task-2',
        title: 'Add pytest test cases for edge-case row parsing',
        description: 'Test empty rows, invalid date formats, missing fields, and unicode anomalies.',
        status: 'todo',
        priority: 'critical',
        due_date: '2025-01-20',
        estimate_minutes: 120,
        tags: ['testing', 'pytest', 'project-0'],
        milestone_id: 'month-1',
        project_id: 'proj-0',
        blocker_note: ''
    },
    {
        id: 'task-3',
        title: 'Survey 20 AI/ML role requirements in target market',
        description: 'Collect recurring requirements across cloud, Python, ML, and MLOps postings.',
        status: 'todo',
        priority: 'normal',
        due_date: '2025-01-25',
        estimate_minutes: 60,
        tags: ['career', 'research'],
        milestone_id: 'month-1',
        project_id: 'proj-0',
        blocker_note: ''
    }
];
