#!/bin/sh
# 부록 작업 파일 만들기: lib.js + 장 코드 여러 개 -> ../apx-<이름>.job.js
# 쓰는 법: sh tools/figma/hp_plugin/apx/build.sh <이름> A01 A03 ...  (장 코드는 out 객체에 결과를 쌓는다)
cd "$(dirname "$0")"
name="$1"; shift
{ cat lib.js; echo 'const out = {};'; for n in "$@"; do echo "// ===== $n ====="; echo '{'; cat "$n.js"; echo '}'; done; echo 'return out;'; } > "../apx-$name.job.js"
(echo '(async()=>{'; cat "../apx-$name.job.js"; echo '})()') > /tmp/apx_chk.js && node --check /tmp/apx_chk.js && echo "ok $name"
