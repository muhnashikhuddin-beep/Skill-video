"""Mix diegetic effects on the original 30 fps timeline. Optional ranges are half-open."""
import array
import subprocess
import sys
import wave

rate = 48000
step = rate // 30
length = 4722 * step

def decode(path):
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',path,'-map','0:a:0',
                                   '-ar',str(rate),'-ac','1','-f','s16le','-'])
    return array.array('h', raw)

voice = decode(sys.argv[1])[:length]
voice.extend(array.array('h',[0]) * (length-len(voice)))
desert, bow = decode('desert.flac'), decode('bow.flac')
fx = array.array('i',[0])*length

def add(at, offset, seconds, peak, source=desert, fade=.016):
    start = round(at*rate)
    clip = source[round(offset*rate):round((offset+seconds)*rate)]
    gain = peak * 32767 / max(1,max(clip),-min(clip))
    edge = round(fade*rate)
    for i in range(min(len(clip),length-start)):
        val = clip[i]*gain
        if i < edge or i >= len(clip)-edge:
            val *= min(i,len(clip)-1-i)/edge
        fx[start+i] += round(val)

for j in range(30):
    add(5.3*j,0,5.92,.012,fade=.62)
for a,b,period in [(4.3,11,.57),(17,21,.61),(32,46.35,.565),(64.6,67.9,.56),
                   (98,100.6,.38),(104.7,108,.625),(119,122.3,.58),(142.55,145.4,.57)]:
    for j in range(int((b-a)/period)):
        add(a+j*period,[6.18,7.04,7.94,9.02][j%4],.36,.077 if period<.5 else .042)
for t in [22.8,28.2,46.42,57.1,59.67,62,88.15,94.53,100.8,103.13,120.1,142.8]:
    add(t,10.22,.81,.042)
for t in [23.33,31.98,47.23,49.08]:
    add(t,13.49,1.28,.086)
add(46.8,12.76,.52,.09)
for t in [68,72,76,89.6,105]:
    add(t,15,3.2,.059)
add(101.44,19.1,.76,.054)
add(101.81,0,.86,.13,bow)
add(102.25,.84,1.65,.17,bow)
add(103.36,20.8,.61,.079)

ranges = [(0,4722)]
if len(sys.argv)>3:
    with open(sys.argv[3]) as f:
        ranges = [tuple(map(int,line.split())) for line in f if line.strip()]
with wave.open(sys.argv[2],'wb') as out:
    out.setparams((1,2,rate,0,'NONE','NONE'))
    for a,b in ranges:
        assert 0 <= a < b <= 4722
        data = voice[a*step:b*step]
        for i,x in enumerate(data):
            v = x + fx[a*step+i]
            if abs(v)>29500:
                delta = abs(v)-29500
                v = (1 if v>0 else -1)*(29500+int(3200*delta/(3200+delta)))
            data[i] = v
        for i in range(min(576,len(data)//2)):
            data[i] = round(data[i]*i/576)
            data[-1-i] = round(data[-1-i]*i/576)
        out.writeframes(data.tobytes())
