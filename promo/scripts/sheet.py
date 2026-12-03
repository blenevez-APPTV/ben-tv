import sys,glob
from PIL import Image
d,out=sys.argv[1],sys.argv[2]
fs=sorted(glob.glob(d+'/f*.jpg'))
ims=[Image.open(f).resize((270,480)) for f in fs]
sheet=Image.new('RGB',(270*len(ims),480))
for i,im in enumerate(ims): sheet.paste(im,(i*270,0))
sheet.save(out)
