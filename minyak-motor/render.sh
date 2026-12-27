cd "$(dirname "$0")"; date +%s; for k in 0 1 2 3; do node seg.cjs $k 4 & done; wait
for k in 0 1 2 3; do echo "file seg$k.mp4"; done > c.txt
ffmpeg -v error -y -f concat -safe 0 -i c.txt -i mix.wav -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 44100 -shortest -movflags +faststart out.mp4
date +%s; ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of compact out.mp4
