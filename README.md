# LLM Coding Evaluator — React Frontend

Vite + React dashboard for the FastAPI LLM coding evaluation backend.

## Features

- Dashboard overview with latest metrics and model comparison chart
- Models page with local Ollama sync and generic model creation
- Task library with `.xlsx` upload and template download
- Experiment creation with model/task selection and attempt count
- Idempotent Run/Resume, Retry Failed, and Clone Experiment controls
- Experiment metrics cards for Pass@1, Pass@5, test-case pass rate, debugging, regression, latency and throughput
- Run audit page showing prompt, raw model response, extracted code and every individual test result
- Responsive layout using React Router DOM

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

The default backend URL is:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The FastAPI backend should be running on port 8000. Its current CORS configuration allows the default Vite origin `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

## Backend metrics compatibility

The frontend supports both the earlier metrics payload keyed by model ID and the revised payload containing `model_id`, `model_name`, normal-test counts, bug-fix counts and regression-test counts. When `model_name` is absent it resolves the model from the experiment details endpoint.
