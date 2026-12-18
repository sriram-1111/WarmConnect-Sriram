#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
export SAM_CLI_TELEMETRY=0 AWS_REGION=${AWS_REGION:-ap-south-1} AWS_DEFAULT_REGION=${AWS_REGION:-ap-south-1} AWS_EC2_METADATA_DISABLED=true
sam validate --lint --template-file template.yaml
sam build --template-file template.yaml
