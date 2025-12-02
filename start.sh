#!/bin/bash
cd "$(dirname "$0")"
python3 -m http.server 8000 &
ngrok http 8000
