#!/usr/bin/env bash
# Run ONLY after approval. No shared stack or role is referenced.
set -euo pipefail
cd "$(dirname "$0")/.."
for tool in aws sam node npm; do
  command -v "$tool" >/dev/null || { echo "Install $tool first."; exit 1; }
done
node scripts/preflight.mjs
region=$AWS_REGION
account=$SOLO_ACCOUNT
stack="warmconnect-sriram-$account"
bash scripts/check.sh
sam deploy --template-file .aws-sam/build/template.yaml --stack-name "$stack" --region "$region" \
  --no-fail-on-empty-changeset --resolve-s3 --confirm-changeset --capabilities CAPABILITY_IAM \
  --tags Project=WarmConnect-Sriram \
  --parameter-overrides "LogRetention=${LOG_RETENTION:-7}" "HostedOrigin=$HOSTED_ORIGIN" "DomainPrefix=warmconnect-sriram-$account-$region"
aws cloudformation describe-stacks --stack-name "$stack" --region "$region" --query 'Stacks[0].Outputs' --output json | node scripts/public-config.mjs
