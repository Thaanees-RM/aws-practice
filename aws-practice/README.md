# AWS Practice — Free Tier DevOps Project

A minimal **serverless** full DevOps practice project that keeps costs within (or close to) AWS Free Tier.

## What you get

- **API**: Node.js AWS Lambda behind HTTP API Gateway (`/hello`).
- **Frontend**: Static single-file page in S3 (optional to enable later) that calls the API.
- **IaC**: Terraform to provision IAM role, Lambda, API Gateway, CloudWatch log group and an SSM Parameter (`/aws-practice/message`).
- **CI/CD**: GitHub Actions that lint, test, package, and (optionally) deploy via OIDC to AWS.
- **Observability**: CloudWatch logs by default; you can add metrics filters/alarms in Terraform later.

> Tip: Stay strictly in Free Tier by avoiding Route53 and paid features. Use the API Gateway default URL and (optionally) S3 website endpoint.

---

## Architecture

- **API Gateway (HTTP API)** → **Lambda (Node.js 20.x)** → **Parameter Store** (reads a message at key: `/aws-practice/message`)
- **CloudWatch Logs** for the Lambda function
- Optional: **S3 static website** to host `app/frontend/index.html`

---

## Prerequisites

- AWS account with Free Tier
- Terraform >= 1.6
- Node.js >= 20, npm
- GitHub repository (for Actions)
- Create an IAM Role for GitHub OIDC (one-time) and note its ARN (see below).

### One-time OIDC setup (AWS console) — summary

1. Create an IAM OIDC identity provider for `token.actions.githubusercontent.com` (audience: `sts.amazonaws.com`).
2. Create an IAM Role with a trust policy for the OIDC provider, and allow it to be assumed by your repo (condition on `repo:<owner>/<repo>:ref:refs/heads/main` for example).
3. Attach minimum policies to that role (e.g., `AWSLambdaFullAccess`, `AmazonAPIGatewayInvokeFullAccess`, `AmazonAPIGatewayAdministrator` (or narrower), `AmazonSSMReadOnlyAccess`, `CloudWatchLogsFullAccess`, `IAMReadOnlyAccess`). For production, replace with least-privilege custom policies.

Paste that role ARN into the workflow secrets or directly in the workflow (better: as a secret).

---

## Quick Start (local)

```bash
# 1) Set up backend dependencies
cd app/backend
npm install

# 2) Run unit tests
npm test

# 3) Package for Lambda (zips code to ../../dist/backend.zip)
npm run package
```

---

## Deploy with Terraform

```bash
cd infra/terraform

# Initialize
terraform init

# Set your AWS region (default: ap-south-1) and project name
terraform apply -var="project_name=aws-practice" -var="aws_region=ap-south-1"
# Confirm the plan to create resources
```

Outputs will include:
- `api_invoke_url` — your HTTP API base URL (e.g., https://xxxxxx.execute-api.ap-south-1.amazonaws.com)

Try it:
```bash
curl "$(terraform output -raw api_invoke_url)/hello"
```

### Parameter Store message
Change the message returned by API:
```bash
aws ssm put-parameter --name "/aws-practice/message" --value "Hello from Parameter Store!" --type String --overwrite --region ap-south-1
```

---

## CI/CD with GitHub Actions

- On pushes to `main` or PRs:
  - Lint + Test
  - Build Lambda zip artifact
  - (optional) Deploy to AWS if branch == `main`

Required GitHub secrets:
- `AWS_ROLE_TO_ASSUME` — the IAM role ARN for OIDC
- `AWS_REGION` — e.g., `ap-south-1`

---

## Clean Up (avoid charges)

```bash
cd infra/terraform
terraform destroy -var="project_name=aws-practice" -var="aws_region=ap-south-1"
```

---

## Next steps

- Add S3 static website and CI deploy of frontend
- Add alarms (Lambda errors) and dashboards (CloudWatch)
- Add canary tests (CloudWatch Synthetics) — note possible costs
- Add CodeQL / Trivy scans in CI
