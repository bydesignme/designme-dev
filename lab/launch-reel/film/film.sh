#!/bin/sh
# The launch reel, animated (owner, 1 Dec: the approved key frames in ../index.html and make.js's beat table, as a 16:10
# 1920 x 1200, 60 fps video of 33 s). Every tile is its real install playing live on a virtual clock, each tile its own page
# (pages.js); the camera is applied afterwards at sub-pixel precision (comp.py), so every move is a true 60 fps move.
#   1. pages.js     the 32 tile pages (30 tiles, and Agent tree in its two other looks for the style wipes)
#   2. survey       each tile's own story for 26 s at 20 fps (cap.js survey/jobs.json), and analyse.py: its activity and where
#                   it finishes (plan.js lands each tile on its finish as the wave reaches its row)
#   3. plan.js      the camera for every frame, the runs (a run is a tile page mounted at a chosen video frame, so its demo is at
#                   its busiest stretch while it is on camera; a tile can switch runs only while it is off camera) and the shots
#   4. cap.js       the shots: each run stepped 1/60 s at a time on the virtual clock (vt-shim.js), two real browser frames after
#                   each step so ResizeObservers deliver, every transition put on the clock, then a clip of the tile rasterised
#                   at its tier (0.75, 1.5, 3.75 and deeper for the zoom-throughs: at least twice what the frame shows)
#   5. headcap.js   the head (head.js: the header logo's own paths, never redrawn) whenever the wordmark changes
#   6. comp.py      the frames; then ffmpeg
# Lab only; nothing ships from here. FILM=<dir> holds the working files (default: launch-reel-film in the temp dir).
set -e
cd "$(dirname "$0")"
W=${FILM:-${TMPDIR:-/tmp}/launch-reel-film}; export FILM=$W
node pages.js
node survey.js
for k in 0 1 2 3; do node cap.js "$W/survey/jobs.json" $k 4 & done; wait
python3 -I analyse.py > /dev/null
node head.js; node corner.js
node plan.js
node headcap.js "$W/headjobs.json"
for k in 0 1 2 3; do SKIP=1 node cap.js "$W/jobs.json" $k 4 & done; wait
for k in 0 1 2 3; do python3 -I comp.py "$W/plan.json" "$W/frames" $k 4 & done; wait
ffmpeg -y -framerate 60 -i "$W/frames/f_%05d.png" -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -movflags +faststart "$W/launch-reel.mp4"
