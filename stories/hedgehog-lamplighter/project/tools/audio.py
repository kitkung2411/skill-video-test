# tools/audio.py : synth music-box lullaby (out/music.wav) + SFX bed (out/sfx.wav) timed from src/timing.json.
# The block between '# ---- sfx' and 'sfx=reverb' holds the EPISODE cues: retime/replace them per story (CUT[i] = start of shot i+1).
import numpy as np, json, wave, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); os.makedirs('out',exist_ok=True)
SR=44100; END=json.load(open('src/timing.json'))['end']; N=int(SR*END); rs=np.random.RandomState(4)
TM=json.load(open('src/timing.json')); L=TM['lines']
CUT=[0]+[max(L[i]['t0']-.3,(L[i-1]['t1']+L[i]['t0'])/2-.15) for i in range(1,len(L))]+[END]
def put(buf,t,s,g=1.0):
    a=int(t*SR); 
    if a>=N or a<0: return
    s=s[:N-a]; buf[a:a+len(s)]+=s*g
def tone(f,d,dec=3.0,parts=((1,1),(2.01,.28),(3.02,.12),(5.4,.05))):
    t=np.arange(int(d*SR))/SR; s=sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*dec*(1+.6*(k-1))) for k,a in parts)
    s[:60]*=np.linspace(0,1,60); return s
def lp(x,k):  # one-pole lowpass
    y=np.zeros_like(x); a=0.0
    import numpy as _n
    from numpy.lib.stride_tricks import sliding_window_view
    w=max(1,int(k)); c=np.cumsum(np.insert(x,0,0)); y=(c[w:]-c[:-w])/w; return np.pad(y,(0,len(x)-len(y)))
def reverb(x,mix=.3):
    y=x.copy()
    for d,g in ((.031,.5),(.047,.42),(.071,.36),(.113,.3),(.173,.24),(.251,.18),(.37,.12)):
        k=int(d*SR); y[k:]+=x[:-k]*g*mix*2
    return y
note=lambda n:440*2**((n-69)/12)
# ---- music box lullaby, 3/4, original melody in C
beat=60/76; music=np.zeros(N)
mel=[(76,1),(79,1),(84,1),(83,2),(79,1),(81,1),(77,1),(81,1),(79,3),(76,1),(79,1),(84,1),(86,2),(84,1),(83,1),(81,1),(79,1),(84,3),
     (81,1),(84,1),(88,1),(86,2),(83,1),(84,1),(81,1),(77,1),(79,3),(76,1),(74,1),(76,1),(77,2),(74,1),(72,1),(76,1),(74,1),(72,3)]
bass=[48,43,41,43,48,43,41,48,41,43,45,43,48,41,43,48]  # one per bar
bars=sum(d for _,d in mel)//3; t=0.4; rep=0
while t<END-1:
    tt=t
    for n,d in mel:
        put(music,tt,tone(note(n),2.2,2.6),.5); tt+=d*beat
    for b in range(bars):
        bt=t+b*3*beat; r=bass[b%len(bass)]
        put(music,bt,tone(note(r+12),2.4,2.0),.28); put(music,bt+beat,tone(note(r+19),1.6,3),.16); put(music,bt+2*beat,tone(note(r+24),1.6,3),.16)
    t=tt
music=reverb(music,.35)
env=np.ones(N); tt=np.arange(N)/SR
duck=lambda a,b,g:np.clip(np.minimum((tt-a)/1.2,(b-tt)/2.0),0,1)*(1-g)
env-=duck(CUT[3]-.3,CUT[6]+1.0,.38)
env*=np.clip(tt/1.0,0,1)*np.clip((END-tt)/2.5,0,1); music*=env
# ---- sfx
sfx=np.zeros(N)
# wind storm: shot 4 to shot 8, weaker once the friends arrive
WT=lambda li,w,n=0:[x['t'] for x in L[li]['words'] if x['w']==w][n]
w=rs.randn(N); w=lp(w,60)-lp(w,400); lfo=.55+.3*np.sin(2*np.pi*.23*tt)+.15*np.sin(2*np.pi*.61*tt+1)
wenv=np.clip(np.minimum((tt-(CUT[3]-.4))/1.5,(CUT[8]+.3-tt)/3.0),0,1); wenv=np.where(tt>CUT[6]+1.5,wenv*.55,wenv)
w2=rs.randn(N); w2=lp(w2,12)-lp(w2,60); sfx+=(w*lfo*9+w2*lfo*2.5)*wenv*.5
def nb(d,k1,k2,dec):  # noise burst band
    x=rs.randn(int(d*SR)); x=lp(x,k1)-lp(x,k2); return x*np.exp(-np.arange(len(x))/SR*dec)
def knock(f=180,g=1.0):
    t_=np.arange(int(.18*SR))/SR; return (np.sin(2*np.pi*f*t_)*np.exp(-t_*38)+.5*np.sin(2*np.pi*f*2.7*t_)*np.exp(-t_*60))*g+nb(.18,4,40,90)*2
strike=lambda:nb(.22,2,9,14)*np.abs(np.sin(np.linspace(0,7,int(.22*SR))))
lampon=lambda t0,n,g=.10:(put(sfx,t0,tone(note(n),1.4,3.5),g),put(sfx,t0+.04,tone(note(n+7),1.0,4.5),g*.5))
# shot 1: tiny chime on "โคมไฟ"
lampon(WT(0,'โคมไฟ'),84,.07)
# shot 2: match strike then the big lamp lights
tl=WT(1,'จุดโคม'); put(sfx,tl-.15,strike(),1.2); lampon(tl+.35,79,.13)
# shot 3: a chime as each lamp is lit (hedgehog x goes -8.6 -> -1.0 over the shot)
d3=CUT[3]-CUT[2]
for k,px in enumerate((-7.2,-2.4)): u=((px-.4)+8.6)/7.6; put(sfx,CUT[2]+.1,strike(),.8) if k==0 else None; lampon(CUT[2]+u*d3,[81,84][k],.10)
# shot 4: lamps flicker and go out
to=WT(3,'ดับลง')
for k in range(5): put(sfx,WT(3,'โคม')+k*.19,nb(.08,3,30,40),.5)
for k,n in enumerate((79,74,67)): put(sfx,to+k*.09,tone(note(n),1.0,4),.08)
put(sfx,to,nb(.6,6,80,6),1.6)
# shot 5: wet match fails to strike
ts=WT(4,'จุด'); put(sfx,ts-.1,strike(),1.4); put(sfx,ts+.25,nb(.5,2,20,9),.35)
for k in range(3): put(sfx,ts+.25+k*.07,tone(note(96-k*3),.3,14),.03)
# shot 7: soft rising chimes as each friend arrives
for t0,n in ((WT(6,'นาก'),72),(WT(6,'แพะ'),76),(WT(6,'เพนกวิน'),79)): put(sfx,t0-.15,tone(note(n),1.6,3),.16); put(sfx,t0-.15,tone(note(n+12),1.2,4),.07)
# shot 8: blanket unfurls (paper/cloth rustle), stones knock "pok pok" with sparks
tg=WT(7,'กาง'); put(sfx,tg-.1,nb(.6,2,14,5)*np.abs(np.sin(np.linspace(0,11,int(.6*SR)))),1.2)
for t0 in (WT(7,'ป๊อก'),WT(7,'ป๊อก',1)):
    put(sfx,t0,knock(330,1.1),.8); put(sfx,t0+.01,knock(520,.6),.4)
    for k in range(4): put(sfx,t0+.03+k*.05,tone(note(98+k*2),.25,16),.035)
# shot 9: ember twinkle, first lamp lights, small campfire crackle
put(sfx,CUT[8]+.1,tone(note(91),.9,6),.06); put(sfx,CUT[8]+.5,tone(note(96),.9,6),.05)
tj=WT(8,'จุด'); lampon(tj,72,.16); lampon(tj+.12,76,.10); lampon(tj+.24,79,.08)
for k in range(40):
    t0=tj+.2+rs.rand()*(CUT[9]-tj-.3); put(sfx,t0,nb(.03,1,6,120),.25+rs.rand()*.3)
# shot 10: each friend's lantern, then the whole village lights up
for t0,n in zip((WT(9,'ต่อ'),WT(9,'ให้'),WT(9,'เพื่อนๆ')),(79,83,86)): lampon(t0,n,.10)
tv=WT(9,'จน'); te=L[9]['t1']
for k,n in enumerate((72,76,79,84,88,91)): put(sfx,tv+k*(te-tv)/6,tone(note(n),1.6,3),.08)
# shot 11: end letters drop
d12=CUT[11]-CUT[10]
for i,n in enumerate((79,84,88,91)): put(sfx,CUT[10]+d12-3.6+i*.16+.45,tone(note(n),2.0,2.5),.14)
sfx=reverb(sfx,.18)
def save(name,x,g):
    x=np.clip(x*g,-1,1); w_=wave.open(name,'wb'); w_.setnchannels(1); w_.setsampwidth(2); w_.setframerate(SR); w_.writeframes((x*32767).astype('<i2').tobytes()); w_.close()
save('out/music.wav',music,.5/np.abs(music).max()); save('out/sfx.wav',sfx,.7/np.abs(sfx).max())
print('ok',[round(c,2) for c in CUT])
# build qk6tg8x5yt
