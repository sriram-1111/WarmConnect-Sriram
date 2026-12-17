#!/usr/bin/env bash
# Run ONLY after approval. No shared stack or role is referenced.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${SOLO_ACCOUNT:?Set the approved 12-digit AWS account number}"
: "${HOSTED_ORIGIN:?Set the independent Amplify branch origin}"
region=${AWS_REGION:-ap-south-1}
[[ "$SOLO_ACCOUNT" =~ ^[0-9]{12}$ && "$HOSTED_ORIGIN" =~ ^https://[a-zA-Z0-9.-]+$ ]]
account=$(aws sts get-caller-identity --query Account --output text --region "$region")
[[ "$account" == "$SOLO_ACCOUNT" ]] || { echo 'Account mismatch'; exit 1; }
stack="warmconnect-sriram-$account"
bash scripts/check.sh
sam deploy --template-file .aws-sam/build/template.yaml --stack-name "$stack" --region "$region" \
  --resolve-s3 --confirm-changeset --capabilities CAPABILITY_IAM \
  --tags Project=WarmConnect-Sriram \
  --parameter-overrides "HostedOrigin=$HOSTED_ORIGIN" "DomainPrefix=warmconnect-sriram-$account-$region"
aws cloudformation describe-stacks --stack-name "$stack" --region "$region" --query 'Stacks[0].Outputs' --output json | node scripts/public-config.mjs
