# LLM Coding Evaluator — React Frontend

Vite + React + Tailwind CSS v4 dashboard for the FastAPI LLM coding evaluation backend.

## Features

- Dashboard overview with latest metrics and model comparison chart
- Models page with local Ollama sync and generic model creation
- Task library with `.xlsx` upload and template download
- Experiment creation with model/task selection and attempt count
- Idempotent Run/Resume, Retry Failed, and Clone Experiment controls
- Experiment metrics cards for Pass@1, Pass@5, test-case pass rate, debugging, regression, latency and throughput
- Run audit page showing prompt, raw model response, extracted code and every individual test result
- Responsive layout using React Router DOM
- Tailwind CSS v4 utility styling with the original visual effects and custom breakpoints preserved
