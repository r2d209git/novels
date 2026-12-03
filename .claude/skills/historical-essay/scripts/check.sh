#!/usr/bin/env bash
# 역사 에세이 검사: novel-writing의 분량·제목·금지어 검사 + 사료 노트 유무 + 원고지 환산.
# 사용법: TARGET=10000 check.sh <작품 폴더>
#   TARGET(장당 목표, 공백 포함, 기본 10000), TOLERANCE(기본 10%)
# 문제가 하나라도 있으면 종료 코드 1.
set -uo pipefail
export LC_ALL=C.UTF-8

work="${1:?작품 폴더를 지정하세요}"
here="$(cd "$(dirname "$0")/.." && pwd)"
base="$here/../novel-writing/scripts/check.sh"
[[ -f "$base" ]] || { echo "없음: $base" >&2; exit 2; }

status=0
TARGET="${TARGET:-10000}" bash "$base" "$work" "$here/presets/historical.banned" || status=$?
(( status > 1 )) && exit "$status"

echo "--- 사료 노트"
missing=0
for f in "$work"/chapters/[0-9][0-9].md; do
  grep -q '사료 노트' "$f" || { echo "없음: $(basename "$f")"; missing=1; }
done
if (( missing )); then status=1; else echo "모든 장에 있음"; fi

echo "--- 원고지 환산(200자)"
with=$(cat "$work"/chapters/[0-9][0-9].md | wc -m)
without=$(cat "$work"/chapters/[0-9][0-9].md | tr -d ' \t\n' | wc -m)
printf '공백 포함 %d자 = 약 %d장 / 공백 제외 %d자 = 약 %d장\n' \
  "$with" $(( (with + 199) / 200 )) "$without" $(( (without + 199) / 200 ))
exit "$status"
