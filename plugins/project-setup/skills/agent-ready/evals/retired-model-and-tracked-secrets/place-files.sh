#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
# Stored as a template so the fake key never sits in this repository under a real credential name.
mv config/service-account.json.template config/service-account.json
git init -q -b main . && git add -A && git -c user.email=t@t -c user.name=t commit -qm init
