#!/bin/sh
# Copy the tested modules into docs/js so GitHub Pages can serve them.
mkdir -p docs/js && cp src/router.js src/solvers.js src/simplex.js docs/js/
