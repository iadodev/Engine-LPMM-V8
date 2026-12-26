import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const name='projects/entrega-no-farol/render/video.mp4'
const target='benchmarks/vila/comparacao.mp4',prev='../backup-LPMM-vila/'+name
for(const file of [prev,name])assert.ok(fs.existsSync(file),'Vídeo ausente '+file)
// Quadro 246 a 276 inclusive. Duas faixas com o mesmo recorte. Reproduz todos a 8 fps.
const panel=i=>'['+i+':v]trim=start_frame=6:end_frame=37,setpts=3*(PTS-STARTPTS),crop=1080:516:0:0[v'+i+']'
execFileSync('ffmpeg',['-v','error','-y','-ss','10','-i',prev,'-ss','10','-i',name,'-filter_complex',panel(0)+';'+panel(1)+';[v0][v1]vstack=inputs=2[out]','-map','[out]','-r','8','-fps_mode','cfr','-frames:v','31','-c:v','libx264','-threads','2','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',target])
const frames=execFileSync('ffprobe',['-v','error','-select_streams','v','-count_frames','-show_entries','stream=width,height,avg_frame_rate,nb_read_frames','-of','json',target])
const [info]=JSON.parse(frames).streams
console.log(info)
assert.equal(+info.nb_read_frames,31)
assert.equal(info.avg_frame_rate,'8/1')
