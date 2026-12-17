# Local AWS checks

Install Node per ../.nvmrc and Python 3.12 with venv. From repository root in Bash run

```sh
python3.12 -m venv "$HOME/.warmconnect-sam"
source "$HOME/.warmconnect-sam/bin/activate"
python -m pip install aws-sam-cli
sam --version
bash infrastructure/scripts/check.sh
```

This runs sam validate --lint and sam build in infrastructure. If the local AWS profile points to a missing entry, run `env -u AWS_PROFILE -u AWS_DEFAULT_PROFILE bash infrastructure/scripts/check.sh` for offline validation only. See [deployment](../docs/deployment.md) for authorized cloud steps.
