#!/usr/bin/env bash
# Pings the deployed site once and prints the HTTP status.
curl -s -o /dev/null -w "%{http_code}\n" "${SITE_URL:-https://example.com}/api/stats"
