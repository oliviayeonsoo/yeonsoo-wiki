#!/bin/sh
# 부록 작업 파일 만들기: lib.js + 장 코드 -> ../apx-<이름>.job.js
# 쓰는 법: sh tools/figma/hp_plugin/apx/build.sh 00-order A01 ...
cd "$(dirname "$0")"
for n in "$@"; do
  cat lib.js "$n.js" > "../apx-$n.job.js"
  (echo '(async()=>{'; cat "../apx-$n.job.js"; echo '})()') > /tmp/apx_chk.js && node --check /tmp/apx_chk.js && echo "ok $n"
done
