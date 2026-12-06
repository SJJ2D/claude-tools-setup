set -e
cd /tmp/claude-0/s/385337670850/scratchpad/gc
ffmpeg -y -loglevel error -ss 31.0 -t 20 -i ~/tools/sfx/music/intro/beginning-6.mp3 -i vo/vo_final.wav  -i /root/tools/sfx/sfx/magic/shimmer-pad.wav -i /root/tools/sfx/sfx/whoosh/soft-medium.wav -i /root/tools/sfx/sfx/impact/glass-shimmer.wav -i /root/tools/sfx/sfx/whoosh/deep.wav -i /home/user/claude-tools-setup/assets/sfx/n4-pack-01/worm-rise.mp3 -i /tmp/claude-0/s/385337670850/scratchpad/gc/subdrop.wav -i /root/tools/sfx/sfx/impact/glass-shimmer.wav  -i /home/user/claude-tools-setup/assets/sfx/n4-pack-01/shield-flicker.mp3 -filter_complex "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.8,afade=t=out:st=18.3:d=1.7,volume=0.55[m];
 [1:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit[v][vs];
 [m][vs]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=350[md];
 [2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.35,adelay=150|150[s1];
 [3:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.45,adelay=3650|3650[s2];
 [4:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.35,adelay=8000|8000[s3];
 [5:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.45,adelay=11450|11450[s4];
 [6:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.6,adelay=13150|13150[s5];
 [7:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.55,adelay=15400|15400[s6];
 [8:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.3,adelay=16200|16200[s7];
 [9:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.4,adelay=100|100[s8];
 [md][v][s1][s2][s3][s4][s5][s6][s7][s8]amix=inputs=10:normalize=0,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.0,atrim=0:20" -ar 48000 mix.wav
ffmpeg -y -loglevel error -framerate 30 -i frames/%04d.png -framerate 30 -i ov/fr/%04d.png -i mix.wav -filter_complex  "[0:v]format=gbrp,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,format=gbrp,split[b][g];[g]gblur=sigma=28,curves=all='0/0 0.6/0.15 1/0.55',format=gbrp[gl];[b][gl]blend=all_mode=screen,format=gbrp,vignette=PI/5,noise=alls=3:allf=t,format=rgba[bg];[bg][1:v]overlay=0:0,format=yuv420p[v]"  -map "[v]" -map 2:a -c:v libx264 -crf 18 -preset slow -c:a aac -b:a 192k -movflags +faststart golden_collections_9x16.mp4
ffprobe -v error -show_entries format=duration,size -of csv=p=0 golden_collections_9x16.mp4
