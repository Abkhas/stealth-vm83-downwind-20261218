#!/usr/bin/env python3
"""Render DOWNWIND screenshots 1024x640 (same layout as main.ts canvas)."""
import math, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def f(sz, bold=True): return ImageFont.truetype(B if bold else R, sz)

CRATES = [(150,210,96,62),(360,330,118,62),(545,185,92,92),(285,465,124,54),(620,445,92,60),(120,380,70,70)]

def cone(d, x, y, facing, length, half, color):
    pts = [(x,y)] + [(x+length*math.cos(facing-half+2*half*i/24),
                      y+length*math.sin(facing-half+2*half*i/24)) for i in range(25)]
    d.polygon(pts, fill=color)

def person(d, x, y, body, skin=(240,205,165), r=15):
    d.ellipse([x-r,y-r+6,x+r,y+r+16], fill=body)          # coat
    d.ellipse([x-9,y-16,x+9,y+2], fill=skin)               # head
    d.rectangle([x-11,y-19,x+11,y-13], fill=(30,30,40))    # cap

def hound(d, x, y, facing):
    d.ellipse([x-20,y-10,x+20,y+12], fill=(216,150,70))
    hx, hy = x+20*math.cos(facing), y+20*math.sin(facing)
    d.ellipse([hx-10,hy-9,hx+10,hy+9], fill=(190,120,50))
    d.polygon([(hx,hy-8),(hx-6,hy-20),(hx+4,hy-10)], fill=(150,90,40))  # ear
    d.line([x-18,y-4,x-34,y-16], fill=(190,120,50), width=5)            # tail

def pill(d, x, y, text, bg, fg=(255,255,255), sz=16):
    w = d.textlength(text, font=f(sz)) + 18
    d.rounded_rectangle([x,y,x+w,y+sz+12], 8, fill=bg)
    d.text((x+9,y+5), text, font=f(sz), fill=fg)
    return w

def shot(idx, wind_deg, wind_name, next_name, veer, player, guards, banner, seen,
         rail_note, decoy=None, carrying=False, cloaked=False):
    img = Image.new("RGB",(1024,640),(16,26,38)); d = ImageDraw.Draw(img,"RGBA")
    # header
    d.rectangle([0,0,1024,76], fill=(10,17,26))
    d.text((22,8),"DOWNWIND",font=f(34),fill=(255,233,168))
    d.text((272,22),"stay upwind — your scent plume betrays you to the hounds",font=f(19),fill=(255,255,255))
    pill(d,22,48,banner,(146,44,70),sz=15)
    # yard
    d.rectangle([18,84,716,556], fill=(29,47,66), outline=(90,130,170), width=2)
    for gx in range(58,716,80): d.line([gx,84,gx,556], fill=(36,56,78), width=1)
    for gy in range(124,556,80): d.line([18,gy,716,gy], fill=(36,56,78), width=1)
    wd = math.radians(wind_deg)
    # wind arrows (big, cyan)
    for i,(ax,ay) in enumerate([(70,120),(230,105),(420,118),(600,102),(140,520),(520,525)]):
        ex,ey = ax+54*math.cos(wd), ay+54*math.sin(wd)
        d.line([ax,ay,ex,ey], fill=(120,220,255,220), width=6)
        for s in (2.6,-2.6):
            d.line([ex,ey,ex+16*math.cos(wd+s),ey+16*math.sin(wd+s)], fill=(120,220,255,220), width=6)
    # scent plume (pink, from player downwind)
    px,py = player
    if not cloaked:
        cone(d,px,py,wd,238,0.42,(255,105,175,105))
        for i in range(9):
            t=i/8; cx,cy = px+238*t*math.cos(wd), py+238*t*math.sin(wd)
            r=8+26*t
            d.ellipse([cx-r,cy-r*0.6,cx+r,cy+r*0.6], fill=(255,130,195,55))
        lx,ly = px+150*math.cos(wd), py+150*math.sin(wd)
        pill(d,lx-72,ly-14,"YOUR SCENT →",(146,44,96),sz=15)
    # vision cones solid amber/red
    for g in guards:
        cone(d,g["x"],g["y"],math.radians(g["face"]),192,0.55,
             (255,84,54,120) if g["pct"]>=50 else (255,190,60,105))
    # crates (cover)
    for (cx,cy,w,h) in CRATES:
        d.rectangle([cx,cy,cx+w,cy+h], fill=(138,106,66), outline=(90,64,36), width=3)
        d.line([cx,cy,cx+w,cy+h], fill=(110,82,48), width=3)
        d.line([cx+w,cy,cx,cy+h], fill=(110,82,48), width=3)
    d.text((150,196),"COVER stops eyes — not noses",font=f(15),fill=(200,220,240))
    # exit + pearl
    d.rectangle([664,96,712,168], fill=(46,190,105), outline=(180,255,210), width=3)
    d.text((670,120),"EXIT",font=f(19),fill=(4,60,30))
    d.ellipse([636,486,664,514], fill=(245,240,255), outline=(170,160,220), width=3)
    d.text((600,518),"PEARL $520",font=f(15),fill=(235,230,255))
    if decoy:
        dx,dy = decoy
        cone(d,dx,dy,wd,180,0.4,(150,255,170,90))
        d.ellipse([dx-11,dy-11,dx+11,dy+11], fill=(120,230,150))
        pill(d,dx-88,dy-44,"ANISEED DECOY −$20",(24,110,60),sz=15)
    # guards + player
    for g in guards:
        if g["kind"]=="hound": hound(d,g["x"],g["y"],math.radians(g["face"]))
        else: person(d,g["x"],g["y"],(70,90,130))
        label = f'{g["name"]} {g["state"]} {g["pct"]}%'
        bg = (170,50,40) if g["pct"]>=50 else (52,72,96)
        pill(d,max(22,min(g["x"]-78,470)),g["y"]-52,label,bg,sz=15)
    person(d,px,py,(240,200,70))
    pill(d,px-34,py+22,"YOU",(120,90,10),sz=15)
    if carrying: pill(d,px-118,py-52,"CARRYING PEARL $520 — caught = lose all",(146,44,70),sz=15)
    # seen meter
    d.rectangle([18,562,716,588], fill=(10,17,26))
    d.text((26,565),f"SEEN {seen}%",font=f(17),fill=(255,255,255))
    d.rectangle([130,568,520,582], fill=(60,70,84))
    d.rectangle([130,568,130+390*seen/100,582], fill=(255,90,60) if seen>=50 else (255,190,60))
    d.text((532,565),"belief cools when upwind",font=f(15),fill=(190,210,230))
    # right rail
    d.rectangle([728,84,1006,556], fill=(21,34,50), outline=(90,130,170), width=2)
    d.text((744,96),"WIND",font=f(17),fill=(140,220,255))
    d.text((744,118),f"→ {wind_name}",font=f(30),fill=(255,255,255))
    d.text((744,154),f"veers {next_name} in {veer}s",font=f(18),fill=(255,214,120))
    d.text((744,182),"forecast arrow never lies",font=f(15,False),fill=(190,210,230))
    d.line([744,212,990,212], fill=(90,130,170), width=2)
    d.text((744,220),"NEXT MOVE — priced",font=f(19),fill=(255,233,168))
    opts = [("1  BANK $210","safe, keep it"),("2  ANISEED −$20","hounds chase false scent 6s"),
            ("3  PEPPER −$45","no scent at all 12s"),("4  CARRY PEARL $520","caught = lose ALL")]
    y=250
    for t,s in opts:
        d.rounded_rectangle([744,y,990,y+52],8,fill=(30,48,70),outline=(110,150,190),width=2)
        d.text((756,y+4),t,font=f(19),fill=(255,255,255))
        d.text((756,y+28),s,font=f(14,False),fill=(190,210,230)); y+=60
    d.text((744,y+2),rail_note,font=f(15),fill=(255,170,190))
    d.text((744,y+26),"blind dash EV −$310",font=f(15),fill=(255,170,190))
    # footer strip
    d.rectangle([0,594,1024,640], fill=(10,17,26))
    d.text((22,602),"384 wind-yards · 1,152 hounds · 768 pearls",font=f(20),fill=(255,233,168))
    d.text((548,608),"solver WAIT UPWIND → CROSS on veer · bot 384/384 worst 28%",font=f(14),fill=(200,220,240))
    path = os.path.join(ROOT,"screenshots",f"shot{idx}.png")
    img.save(path, optimize=True)
    print(path, os.path.getsize(path))

G = lambda name,kind,x,y,face,state,pct: dict(name=name,kind=kind,x=x,y=y,face=face,state=state,pct=pct)
shot(0, 0,"EAST","SOUTH",9,(300,430),
     [G("BRACKEN","hound",520,430,180,"TRACKING SCENT",62),
      G("MOSS","keeper",470,240,120,"PATROL",8),
      G("TERN","keeper",640,330,200,"SUSPICIOUS ?",34)],
     "NEAR MISS — plume on BRACKEN's nose, cover won't save you",62,"winded! break upwind now")
shot(1, 90,"SOUTH","WEST",12,(430,210),
     [G("BRACKEN","hound",560,470,250,"CHASING DECOY",18),
      G("MOSS","keeper",250,300,40,"PATROL",5),
      G("TERN","keeper",620,250,170,"LISTENING",22)],
     "ANISEED DECOY −$20 — hounds chase the false scent",22,"decoy holds 6s — cross now",
     decoy=(560,390))
shot(2, 180,"WEST","NORTH",6,(560,300),
     [G("BRACKEN","hound",330,300,0,"NO SCENT ?",12),
      G("MOSS","keeper",450,470,300,"PATROL",9),
      G("TERN","keeper",210,180,80,"SUSPICIOUS ?",28)],
     "PEPPER CLOAK −$45 — no scent at all for 12s",28,"scentless — slip past BRACKEN", cloaked=True)
shot(3, -90,"NORTH","EAST",4,(470,470),
     [G("BRACKEN","hound",470,240,90,"TRACKING SCENT",71),
      G("MOSS","keeper",250,380,20,"PATROL",14),
      G("TERN","keeper",640,420,210,"SUSPICIOUS ?",41)],
     "CARRY PEARL $520 — wind veers NORTH in 4s, caught = lose all",71,"veer coming — move upwind",
     carrying=True)
