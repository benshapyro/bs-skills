#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main . && git add -A && git -c user.email=t@t -c user.name=t commit -qm init
