#!/bin/sh
# Assemble the film. Run from a work folder outside the repository that holds:
#   frames/   from film/capture.mjs (30 fps, 25.4 s)
#   vo/       l1.wav .. l5.wav, spoken with Windows System.Speech (Microsoft Zira)
#   press/card.webm  make.fun's 9:16 transparent referral end card, from https://make.fun/press/manifest.json
#   jbm-bold.ttf     JetBrains Mono Bold, for the referral code
set -e
CODE=a8dvmwfr
BODY=25.4
HOLD=3.5
REST=1.433

# Sound bed made here: a soft pulse and a low pad, no downloaded audio.
ffmpeg -y -v error \
  -f lavfi -i "aevalsrc='0.30*sin(2*PI*55*t)*exp(-14*mod(t,0.5))+0.05*sin(2*PI*220*t)*exp(-22*mod(t+0.25,0.5))+0.025*sin(2*PI*330*t)*(0.5+0.5*sin(2*PI*0.25*t))':s=48000:d=28.9" \
  -i vo/l1.wav -i vo/l2.wav -i vo/l3.wav -i vo/l4.wav -i vo/l5.wav \
  -filter_complex "[0]volume=0.45,afade=t=out:st=27.9:d=1[bed];
[1]aresample=48000,adelay=100:all=1[a];[2]aresample=48000,adelay=4100:all=1[b];[3]aresample=48000,adelay=8400:all=1[c];
[4]aresample=48000,adelay=12800:all=1[d];[5]aresample=48000,adelay=23500:all=1[e];
[bed][a][b][c][d][e]amix=inputs=6:duration=first:normalize=0,alimiter=limit=0.9,aformat=channel_layouts=stereo[mix]" \
  -map "[mix]" mix.wav

# Picture: body, last frame held, the house end card over it (files used as they are), then the referral code.
ffmpeg -y -v error -framerate 30 -i frames/f%05d.jpg -c:v libvpx-vp9 -i press/card.webm -i mix.wav -filter_complex "
[0:v]scale=1080:1920,setsar=1,fps=60,tpad=stop_mode=clone:stop_duration=$HOLD,format=yuva420p,split[clip][soft];
[soft]gblur=sigma=28,eq=saturation=0.35,fade=t=in:st=$BODY:d=0.8:alpha=1[soft2];
[clip][soft2]overlay[bg];
[1:v]format=yuva420p,setpts=PTS-STARTPTS+$BODY/TB[card];
[bg][card]overlay=eof_action=repeat:enable='gte(t,$BODY)',
drawbox=x=208:y=1230:w=9:h=82:color=white:t=fill:enable='gte(t,$BODY+$REST)',
drawtext=fontfile=jbm-bold.ttf:text=$CODE:fontsize=62:fontcolor=0x191419:x=210:y=1271-text_h/2:enable='gte(t,$BODY+$REST)',
format=yuv420p[v]" \
  -map "[v]" -map 2:a -c:v libx264 -preset medium -crf 20 -r 30 -c:a aac -b:a 160k -t 28.9 -movflags +faststart one-prompt-game.mp4

ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height -of compact one-prompt-game.mp4
