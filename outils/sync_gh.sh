#!/bin/bash
# Copie le jeu vers le dépôt GitHub et pousse. Usage : sync_gh.sh "message"
set -e
R=/home/claude/braves-du-voile; H=/home/claude/hds
cd $H; for f in $(ls | grep -v "\.bak"); do rm -rf "$R/$f"; cp -r "$f" "$R/"; done
V=$(date +%s); sed -i -E "s/(src=\"(data|art|eart|game|chibi|planets|sdata[0-9]+)\.js)\"/\1?v=$V\"/g; s/(href=\"theme\.css)\"/\1?v=$V\"/" $R/index.html
# GoatCounter : uniquement sur la version GitHub
grep -q goatcounter $R/index.html || sed -i 's#</head>#<script data-goatcounter="https://braves-du-voile.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n</head>#' $R/index.html
cp /home/claude/prompts/*.py /home/claude/prompts/rebuild.sh $R/outils/
cd $R; git add -A; git commit -qm "$1" || true; git -c push.negotiate=true push -q origin main 2>&1 | grep -v "negotiat" || true; git log --oneline | head -1
