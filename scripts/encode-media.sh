#!/usr/bin/env bash
# Encode source media into site/public/media. Usage: bash encode-media.sh <live-files-dir> <out-dir>
# Runs one ffmpeg at a time (laptop thermals). Skips outputs that already exist.
set -u
SRC="$1"; OUT="$2"
mkdir -p "$OUT/img" "$OUT/plans" "$OUT/video" "$OUT/brand"

webp() { # in name maxw quality
  local in="$SRC/$1" name="$2" q="${3:-78}"
  for w in 2560 1280; do
    local o="$OUT/img/$name@$w.webp"
    [ -s "$o" ] && continue
    ffmpeg -v error -y -i "$in" -vf "scale='min($w,iw)':-2:flags=lanczos" -c:v libwebp -quality "$q" "$o" || echo "FAIL $1"
  done
}
plan() { # in name — tall drawings, cap height 2400
  local o="$OUT/plans/$2.webp"
  [ -s "$o" ] && return
  ffmpeg -v error -y -i "$SRC/$1" -vf "scale=-2:'min(2400,ih)':flags=lanczos" -c:v libwebp -quality 82 "$o" || echo "FAIL $1"
}
video() { # in name
  local in="$SRC/$1" n="$2"
  [ -s "$OUT/video/$n.mp4" ] || ffmpeg -v error -y -i "$in" -an -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart "$OUT/video/$n.mp4"
  [ -s "$OUT/video/$n-720.mp4" ] || ffmpeg -v error -y -i "$in" -an -vf scale=1280:-2 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart "$OUT/video/$n-720.mp4"
  [ -s "$OUT/video/$n.jpg" ] || ffmpeg -v error -y -i "$in" -frames:v 1 -vf scale=1920:-2 -q:v 4 "$OUT/video/$n.jpg"
}

# project covers
webp "images/new/alblock.jpg" alblock
webp "images/new/ambattur.jpg" ambattur
webp "images/new/besantnagar.jpg" besant-nagar
webp "images/new/cent.jpg" cent
webp "images/new/GILL NAGAR.jpg" gill-nagar
webp "images/new/maha.jpg" maha
webp "images/new/man.jpg" man
webp "images/new/nun.jpg" nun
webp "images/new/perunkudi.jpg" perungudi
webp "images/new/roya.jpg" royapettah
webp "images/new/tblock.jpg" t-block
webp "images/new/vblockanna.jpg" v-block
webp "images/new/wblock.jpg" w-block
webp "images/new/zblock.jpg" z-block
# home / about / contact
webp "images/commercial.jpg" commercial
webp "images/residential-2.jpg" residential
webp "images/contact.png" contact
webp "images/About/how-we-work.png" how-we-work
webp "images/About/mission.png" mission
# Katupakkam
webp "images/Final Files/katupakkam copy.jpg" katupakkam-wide
webp "images/Final Files/katupakkam.jpg" katupakkam-tall
for i in 1 2 3 4 5 6; do webp "images/Final Files/kat-gallery/$i.png" "kat-gallery-$i"; done
webp "images/Final Files/Kattupakkam Key Map.jpg" kat-keymap 85
plan "images/Final Files/kat-plans/one.png" kat-plan-1
plan "images/Final Files/kat-plans/two.png" kat-plan-2
plan "images/Final Files/kat-plans/three.png" kat-plan-3
plan "images/Final Files/kat-plans/four.png" kat-plan-4
# Anna Nagar
for i in 1 2 3 4 5 6; do f="images/Final Files/kknagar/$i.png"; [ -f "$SRC/$f" ] || f="images/Final Files/kknagar/$i.jpg"; webp "$f" "anna-gallery-$i"; done
webp "images/Final Files/kknagar/front-banner.jpg" anna-front
webp "images/Final Files/kknagar/front-banner copy.jpg" anna-front-tall
webp "images/Final Files/kknagar/key_plan.png" anna-keymap 85
plan "images/Final Files/kknagar/floorplan.jpg" anna-plan-1
# brand
[ -s "$OUT/brand/logo.png" ] || ffmpeg -v error -y -i "$SRC/images/Final Files/logo.png" -vf scale=1200:-2 "$OUT/brand/logo.png"
[ -s "$OUT/brand/bluelogo.png" ] || cp "$SRC/images/Final Files/bluelogo.png" "$OUT/brand/bluelogo.png"
[ -s "$OUT/brand/favicon.png" ] || ffmpeg -v error -y -i "$SRC/images/favico.png" -vf scale=256:-2 "$OUT/brand/favicon.png"
mkdir -p "$OUT/brochure"
cp -n "$SRC/brochure/VILLA 49 BROUCHURE.pdf" "$OUT/brochure/villa-49.pdf"
cp -n "$SRC/brochure/SERENE - 3 BHK - BROUCHURE.pdf" "$OUT/brochure/serene-3bhk.pdf"
# video
video "video/day_video.webm" day
video "video/night_video.webm" night
video "video/anna.mp4" anna
echo DONE
