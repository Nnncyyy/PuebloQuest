from PIL import Image,ImageDraw
from pathlib import Path
import random
P=Path(__file__).parent/'assets'; P.mkdir(exist_ok=True)
r=random.Random(42)
def canvas(w,h):
 im=Image.new('RGBA',(w,h)); return im,ImageDraw.Draw(im)
def rect(d,b,c,o=None): d.rectangle(b,fill=c,outline=o)
def save(im,n): im.save(P/(n+'.png'))
def window(d,x,y,w=16,h=22):
 rect(d,(x-2,y-2,x+w+2,y+h+2),'#bba383','#715b49'); rect(d,(x,y,x+w,y+h),'#35484c'); rect(d,(x+2,y+2,x+w-2,y+h-3),'#67939a'); d.line((x+w//2,y,x+w//2,y+h),fill='#e2c6a0',width=2); d.line((x,y+h//2,x+w,y+h//2),fill='#cbb18e'); rect(d,(x-3,y+h+2,x+w+3,y+h+4),'#7d6250')
def arch(d,x,y,w,h):
 d.rounded_rectangle((x-3,y-3,x+w+3,y+h),radius=w//2,fill='#cdbb9e',outline='#87735d'); d.rounded_rectangle((x,y,x+w,y+h),radius=w//2,fill='#55443c'); rect(d,(x,y+w//2,x+w,y+h),'#55443c'); d.line((x+w//2,y+8,x+w//2,y+h),fill='#8f6d4d',width=2)
def masonry(d,x,y,w,h,base):
 rect(d,(x,y,x+w,y+h),base,'#85745e')
 for yy in range(y+5,y+h,7):
  d.line((x+1,yy,x+w-1,yy),fill='#aa987e');
  for xx in range(x+((yy//7)%2)*8+8,x+w,16): d.line((xx,yy-5,xx,yy),fill='#aa987e')
def plant(d,x,y):
 rect(d,(x-4,y,x+4,y+7),'#b66c49','#744a36'); d.ellipse((x-8,y-9,x+8,y+3),fill='#466b3f'); d.ellipse((x-6,y-11,x+3,y-2),fill='#769a54');
 for a,b in [(-5,-6),(4,-5),(0,-9)]: rect(d,(x+a,y+b,x+a+2,y+b+2),'#db7095')
for n,col,wall,kind in [('cafe','#397d76','#e6b99a','coffee'),('artesanias','#a44f75','#e4bda0','art'),('antojitos','#c66d38','#e8c99b','food'),('souvenirs','#776695','#cbbbd3','gift')]:
 im,d=canvas(144,120); d.ellipse((5,108,143,119),fill='#50483a55'); masonry(d,7,20,130,91,wall)
 rect(d,(3,6,141,25),'#754d3e','#44382f');
 for yy in range(7,24,5):
  for xx in range(5+(yy%2)*5,140,10): rect(d,(xx,yy,xx+8,yy+3),col,'#5a4940')
 rect(d,(5,25,139,29),'#f3d9af','#9d7959')
 for x in [18,60,102]: window(d,x,34,21,20); plant(d,x+10,57)
 rect(d,(7,63,137,72),'#5a3d37');
 for x in range(7,138,10): rect(d,(x,65,min(x+9,137),78),col if ((x-7)//10)%2==0 else '#f9e6be')
 arch(d,60,81,25,30)
 for x in [14,99]:
  rect(d,(x,81,x+30,105),'#594637','#c5a87c'); rect(d,(x+3,84,x+27,102),'#d4a45e');
  for j in range(4):
   c=r.choice(['#da7451','#e9c26e','#6f9b84','#d68aa8']); rect(d,(x+4+j*6,92,x+8+j*6,100),c,'#634c3e')
 for x in [9,135]: plant(d,x,109)
 save(im,n)
im,d=canvas(360,174); d.ellipse((8,153,355,173),fill='#524b3e55'); masonry(d,37,55,286,101,'#c6b49b');
for x in [20,284]:
 masonry(d,x,26,56,130,'#bfb098'); rect(d,(x-3,50,x+59,55),'#e1cfad','#85735e'); arch(d,x+16,35,24,34); rect(d,(x-2,75,x+58,80),'#e1cfad','#85735e'); arch(d,x+17,91,22,32); d.ellipse((x+4,7,x+52,49),fill='#a69780',outline='#716653');
 for k in range(4): d.arc((x+4+k*5,7,x+52-k*5,49),180,360,fill='#e0c9a4');
 rect(d,(x+27,0,x+30,12),'#77674d'); rect(d,(x+22,4,x+35,6),'#77674d')
d.polygon([(77,58),(180,15),(283,58)],fill='#c4ab88',outline='#82715d'); d.ellipse((151,24,209,72),fill='#a88e69',outline='#75644f');
for x in [93,132,216,255]: rect(d,(x,68,x+9,151),'#e5d2b0','#9c886e'); rect(d,(x-3,65,x+12,70),'#b4a082')
for x in [105,230]: arch(d,x,100,25,51)
arch(d,157,88,46,63); d.ellipse((169,58,191,80),fill='#786b58',outline='#f1daba');
for j in range(4): rect(d,(30-j*3,155+j*4,330+j*3,158+j*4),'#c6b59b' if j%2==0 else '#9f907a')
save(im,'catedral')
im,d=canvas(165,390); masonry(d,4,5,156,378,'#ad705b');
for x in [8,78,150]: rect(d,(x,6,x+5,382),'#e0bca0','#86614e')
for y in range(21,370,43):
 for x in [23,98]: window(d,x,y,27,24); rect(d,(x-3,y+26,x+30,y+29),'#413c38');
rect(d,(3,4,162,12),'#835c48'); rect(d,(3,374,162,384),'#d5b192'); save(im,'palacio')
im,d=canvas(48,48); rect(d,(0,0,47,47),'#c9bda5');
for y in range(0,48,12):
 for x in range(-12 if y%24 else 0,48,24):
  c=r.choice(['#d5c9b3','#c9bea9','#d0c3aa','#c4b69e']); rect(d,(x,y,x+22,y+10),c); d.line((x+1,y+1,x+21,y+1),fill='#e0d2bb')
save(im,'pavement')
im,d=canvas(48,64); d.ellipse((3,53,45,63),fill='#514b3a55'); rect(d,(21,32,27,59),'#795136','#503e2c');
for x,y,rad,c in [(24,28,20,'#395c39'),(13,23,12,'#577b41'),(32,22,14,'#62884b'),(22,13,15,'#83a455'),(12,13,9,'#759649')]: d.ellipse((x-rad,y-rad,x+rad,y+rad),fill=c)
for i in range(80):
 x,y=r.randrange(5,43),r.randrange(5,39)
 if im.getpixel((x,y))[3] and y<39: rect(d,(x,y,x+1,y+1),r.choice(['#98b45f','#557b40','#6d914d']))
save(im,'tree')
im,d=canvas(100,80); d.ellipse((7,72,94,79),fill='#554b4055'); rect(d,(12,20,88,73),'#726184','#493b60'); rect(d,(8,15,92,28),'#a35099','#513960'); rect(d,(17,31,83,66),'#ded0b6','#4e3d64'); rect(d,(31,34,69,57),'#3f4a5d','#8c75a2'); rect(d,(44,37,56,53),'#a5d6ce'); rect(d,(10,65,90,73),'#947eab'); d.text((33,18),'CoDi',fill='#fff3db'); save(im,'kiosk')
