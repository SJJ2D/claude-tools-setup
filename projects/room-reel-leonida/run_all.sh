export SSL_CERT_FILE=~/tools/ca-all.pem
B=~/tools/blender/blender
$B -b -P scene/build.py -- --mode clay --pct 75 --frames 1-150 --out renders/clay/ > renders/clay.log 2>&1
$B -b -P scene/build.py -- --mode cycles --pct 50 --samples 20 --frames 151-318 --out renders/cycles/ > renders/cycles.log 2>&1
echo ALLDONE >> renders/cycles.log
