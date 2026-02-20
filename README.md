# Terraform scaffold — Smart Learning Platform (medium)

What this scaffold provisions (medium scope):
- Amazon Cognito (user pool + client)
- API Gateway (HTTP API) + example Lambda (Node.js)
- S3 bucket for media
- DynamoDB table (sessions/presence)
- ECS cluster + sample Fargate service behind ALB
- Aurora (single writer small instance) — optional via variable
- OpenSearch domain — optional via variable
- GitHub Actions workflow (terraform plan/apply)

Quickstart
1. Install Terraform (>= 1.3.0) and configure AWS credentials (AWS CLI or environment variables).
2. cd ai-education/terraform
3. terraform init
4. terraform plan -out=tfplan
5. terraform apply -auto-approve tfplan

Notes
- This is a **starter scaffold**: variables toggle heavy resources (Aurora/OpenSearch).
- Change sensitive values (DB password) via `terraform.tfvars` or CI secrets — do not commit secrets.
- CI runs in `.github/workflows/terraform.yml` and expects AWS credentials in repository secrets.

Next steps
- Replace sample container and Lambda with your microservices.
- Add modules for advanced networking, monitoring, and IAAM policies.

Frontend & Backend (local)
- Frontend (React + Vite) is in `ai-education/frontend/`. Run `cd ai-education/frontend && npm ci && npm run dev`.
- Backend (Express) is in `ai-education/backend/`. Run `cd ai-education/backend && npm ci && npm run dev` (listens on port 3001).

CI/CD & deploy
- The GitHub Actions workflow builds the frontend and syncs `frontend/dist/` to the S3 bucket created by Terraform (runs on `main`).
- To deploy the full stack, push to `main` and ensure AWS credentials are configured in repository secrets.

