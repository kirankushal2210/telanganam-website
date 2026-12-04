#!/usr/bin/env bash
# OWASP ZAP baseline (passive) scan. Needs Docker and about 2 GB of free memory.
# Run against a LOCAL or STAGING copy; the baseline scan is passive, but it
# spiders every page, so keep it off the live site unless you own the risk.
#   bash qa/security/zap-baseline.sh http://host.docker.internal:3199
set -euo pipefail
TARGET="${1:-http://host.docker.internal:3199}"
mkdir -p qa/reports/zap
docker run --rm -v "$(pwd)/qa/reports/zap:/zap/wrk" ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t "$TARGET" -r zap-report.html -J zap-report.json -m 3 || true
echo "Report: qa/reports/zap/zap-report.html"
