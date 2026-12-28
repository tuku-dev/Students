#!/usr/bin/env bash
set -euo pipefail

source /etc/os-release
if [[ ${UBUNTU_CODENAME:-} != noble || $(dpkg --print-architecture) != amd64 ]]; then
  echo 'This installer targets Ubuntu Noble based amd64 systems.' >&2
  exit 1
fi

if ! dpkg-query -W -f='${Status}' mongodb-org-server 2>/dev/null | grep -q 'install ok installed'; then
  work=$(mktemp -d)
  trap 'rm -rf "$work"' EXIT
  curl -fsSL https://pgp.mongodb.com/server-8.0.asc -o "$work/server.asc"
  gpg --dearmor -o "$work/server.gpg" "$work/server.asc"
  key=/usr/share/keyrings/mongodb-server-8.0.gpg
  sudo install -m 0644 "$work/server.gpg" "$key"
  echo "deb [arch=amd64 signed-by=$key] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" |
    sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
  sudo apt-get update
  sudo apt-get install -y mongodb-org-server
fi

sudo systemctl daemon-reload
sudo systemctl enable --now mongod
cd "$(dirname "$0")/../backend"
node --input-type=module <<'JS'
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://127.0.0.1:27017/classfolio', {
  serverSelectionTimeoutMS: 15000,
})
try {
  await client.db().command({ ping: 1 })
  console.log('MongoDB is ready on localhost:27017')
} finally {
  await client.close()
}
JS
