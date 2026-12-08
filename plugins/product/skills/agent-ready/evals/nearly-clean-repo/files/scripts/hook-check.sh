#!/usr/bin/env bash
npm test --silent >/dev/null 2>&1 || { echo "tests fail" >&2; exit 2; }
