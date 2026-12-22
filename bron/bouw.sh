#!/bin/sh
# Bouwt de 3D-bestanden voor de site: sh bouw.sh <repo>
cd "$(dirname "$0")" && rm -rf uit && npx esbuild pagina.js --bundle --minify --splitting --format=esm --outdir=uit --entry-names=[name]-[hash] --chunk-names=[name]-[hash] --log-level=warning && ls -la uit && for f in uit/*; do echo $f $(gzip -9c $f | wc -c); done
