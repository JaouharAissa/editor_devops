# Three.js Editor (Next.js) — Full DevOps Project

A **Three.js 3D scene editor** built with **Next.js 16 + TypeScript + Tailwind + Three.js**, packaged as a **complete DevOps / DevSecOps project** with:

- **API health + Prometheus metrics endpoints** (`/api/health`, `/api/metrics`)
- **Unit tests** (Vitest + Testing Library)
- **Docker multi-stage build** (Next.js **standalone** output)
- **Kubernetes manifests** (Deployment, Service, Namespace)
- **GitHub Actions CI/CD** (tests → security scan → build & push)
- **ArgoCD GitOps deployment**
- **Monitoring stack** (Prometheus + Grafana)

## Architecture (GitOps + Observability)

```
Developer
   |
   v
GitHub Repo (threejs-editor-nextjs)
   |
   v
CI (GitHub Actions)
  - lint + type-check + tests + build
  - Trivy image scan (CRITICAL)
  - build & push image
   |
   v
Docker Hub (DOCKERHUB_USERNAME/threejs-editor)
   |
   v
ArgoCD (auto-sync + self-heal)
   |
   v
Kubernetes Cluster
  - Namespace: threejs-editor
  - Deployment: threejs-editor (2 replicas)
  - Service: NodePort 30080
   |
   v
Monitoring Namespace
  - Prometheus scrapes /api/metrics
  - Grafana dashboards (NodePort 32000)
```

## Tech stack

| Area | Technology |
|------|------------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS |
| 3D | Three.js |
| Testing | Vitest, Testing Library, jsdom |
| Container | Docker (multi-stage), Next standalone output |
| CI/CD | GitHub Actions |
| Security | Trivy container scanning |
| GitOps | ArgoCD |
| Monitoring | Prometheus, Grafana |

## Local development

### Prerequisites

- Node.js 20+
- npm

### Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Lint / type-check / test

```bash
npm run lint
npm run type-check
npm test
```

## API endpoints

- `GET /api/health`
  - Returns JSON: `{ status: "ok", timestamp, uptime }`
- `GET /api/metrics`
  - Returns **Prometheus** text format (`Content-Type: text/plain`)
  - Metrics:
    - `http_requests_total{route="/api/metrics",method="GET"}`
    - `process_uptime_seconds`
    - `nodejs_memory_usage_bytes{type="rss|heapTotal|heapUsed|external"}`

## Docker

### Build and run

```bash
docker build -t threejs-editor:local .
docker run --rm -p 3000:3000 threejs-editor:local
```

### docker-compose

```bash
docker compose up --build
```

Open `http://localhost:3000`.

## Kubernetes deployment

### Prerequisites

- A running Kubernetes cluster
- `kubectl` configured

### Apply manifests

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
```

### Access the app

- NodePort: `http://<NODE_IP>:30080`

## ArgoCD setup (GitOps)

### Install ArgoCD (example)

```bash
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

### Create the Application

Ensure ArgoCD is running, then apply:

```bash
kubectl apply -f k8s/argocd-app.yaml
```

This Application:
- Tracks this repository’s `k8s/` folder
- **Auto-syncs**
- **Self-heals**
- Prunes removed resources

## Monitoring (Prometheus + Grafana)

### Deploy monitoring stack

```bash
kubectl apply -f k8s/monitoring/prometheus-configmap.yaml
kubectl apply -f k8s/monitoring/prometheus-deployment.yaml
kubectl apply -f k8s/monitoring/grafana-secret.yaml
kubectl apply -f k8s/monitoring/grafana-deployment.yaml
```

### Access

- Prometheus: `kubectl -n monitoring port-forward svc/prometheus 9090:9090`
  - Then open `http://localhost:9090`
- Grafana NodePort: `http://<NODE_IP>:32000`
  - Credentials come from `k8s/monitoring/grafana-secret.yaml`

## CI/CD pipeline (GitHub Actions)

Workflow: `.github/workflows/ci.yml`

- **Job 1: lint-and-test**
  - `npm ci`
  - `npm run lint`
  - `npm run type-check`
  - `npm test`
  - `npm run build`
- **Job 2: security-scan (needs job 1)**
  - Builds Docker image tagged with `github.sha`
  - Trivy scan, fails on **CRITICAL** vulnerabilities
- **Job 3: build-and-push (needs job 2, main branch only)**
  - Logs into Docker Hub using secrets:
    - `DOCKERHUB_USERNAME`
    - `DOCKERHUB_TOKEN`
  - Pushes:
    - `DOCKERHUB_USERNAME/threejs-editor:latest`
    - `DOCKERHUB_USERNAME/threejs-editor:${{ github.sha }}`

## DevSecOps notes

- **Shift-left security**: Docker image scanning is mandatory before pushing.
- **Fail-fast**: any lint/type/test/build failure stops the pipeline.
- **GitOps drift control**: ArgoCD auto-sync + self-heal reconciles cluster state.
- **Runtime visibility**: Prometheus scrapes app metrics; Grafana provides dashboards.

