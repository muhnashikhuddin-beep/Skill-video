from PIL import ImageFont
import subprocess
file=open("title.ass","w")
def out(*a):print(*a,file=file)
out("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Inter,68,&H0074DEFF,&HFF74DEFF,&H00141923,&H90110B16,-1,0,0,0,100,100,0,0,1,4,3,8,0,0,0,1
Style: Title,Lora,95,&H009CE5FF,&H00A1E8FF,&H00231C24,&H9009060A,-1,0,0,0,100,100,0,0,1,3,4,8,0,0,0,1
Style: Note,Inter,40,&H0067CBF7,&H0067CBF7,&H00201B20,&H990F0C13,-1,0,0,0,100,100,3,0,1,2,1,8,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text""")
def tm(t):
 n=round(t*100)
 return f'0:{n//6000:02}:{n//100%60:02}.{n%100:02}'
def add(a,b,style,x,y,s,fx=r'\fad(180,160)',move=False):
 p=fr'\move({x},{y+35},{x},{y},0,360)' if move else fr'\pos({x},{y})'
 out(f'Dialogue: 0,{tm(a)},{tm(b)},{style},,0,0,0,,{{{p}{fx}}}{s}')
font=ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','Inter:bold']).decode(),100)
rows=[(float(a),b) for a,b in (s.strip().split(' ',1) for s in open('cue') if s.strip())]
for (a,s),(b,_) in zip(rows,rows[1:]):
 if s=='-':continue
 size=min(84,int(94000/font.getlength(s)))
 if size<71:
  words=s.split()
  i=min(range(1,len(words)),key=lambda i:abs(len(' '.join(words[:i]))-len(' '.join(words[i:]))))
  words[i]=r'\N'+words[i]
  size=77
 else:words=s.split()
 weights=[len(w.replace(r'\N',''))**.72 for w in words]
 duration=int(100*(b-a)*.87)
 line=''
 for j,w in enumerate(words):
  if j and not w.startswith(r'\N'):line+=' '
  line+=r'{\ko%d}'%round(duration*weights[j]/sum(weights))+w
 add(a,b,'Sub',526,1390 if r'\N' in line else 1450,line,fr'\fs{size}\shad0\fad(0,30)')
add(.22,4.13,'Note',540,187,'KISAH SIRAH',r'\fsp8\fad(320,240)')
add(.22,4.13,'Title',540,242,'Sariyah Nakhlah',r'\fs106\fad(320,240)',True)
add(11.3,16.5,'Note',540,208,'MADINAH   /   RAJAB 2 H')
add(68,71.5,'Note',540,214,'LEMBAH NAKHLAH')
add(132.6,141.95,'Note',540,205,'QS. AL-BAQARAH   /   217')
add(0,157.38,'Note',540,1630,'@nashih.muh',r'\alpha&H4A&\fs35\fsp1\bord1.6\fad(350,390)')
add(145.52,157.37,'Note',540,408,'SARIYAH NAKHLAH',r'\fsp7\fad(360,410)')
add(145.6,157.37,'Title',540,482,'Tiga pesan',r'\fs117\fad(390,410)',True)
for j,(a,s) in enumerate([(147.98,'Jaga rahasia yang'+r'\N'+'diamanahkan.'),(149.91,'Patuhi aturan yang'+r'\N'+'telah ditetapkan.'),(150.87,'Tetap tegakkan'+r'\N'+'keadilan.')]):
 y=742+j*241
 add(a,157.37,'Title',133,y-7,'0'+str(j+1),r'\an7\fs77\1c&H53C3FC&\bord1\fad(230,410)',True)
 add(a,157.37,'Sub',283,y,s,r'\an7\fs74\bord1\1c&HACE6FF&\fad(230,410)',True)

