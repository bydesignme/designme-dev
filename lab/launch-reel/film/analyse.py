# Survey analysis: per tile, the activity (mean abs diff between 20 fps thumbnails), the story's ends (DM.again calls),
# and a contact strip (every 0.5 s, 0..26 s) to choose each shot's moment.
import sys, os, json
from PIL import Image, ImageChops, ImageDraw, ImageFont
D = os.path.join(os.environ.get('FILM') or os.path.join(__import__('tempfile').gettempdir(), 'launch-reel-film'), 'survey')
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
out = {}
names = sorted(n for n in os.listdir(D) if os.path.isdir(os.path.join(D, n)))
for n in names if len(sys.argv) < 2 else sys.argv[1:]:
    d = os.path.join(D, n); fs = sorted(os.listdir(d))
    act = []; prev = None
    for f in fs:
        im = Image.open(os.path.join(d, f)).convert('L')
        if prev is not None:
            h = ImageChops.difference(im, prev).histogram(); act.append(round(sum(i * c for i, c in enumerate(h)) / (im.width * im.height), 3))
        prev = im
    log = json.load(open(d + '.json')) if os.path.exists(d + '.json') else {}
    out[n] = { 'act':act, 'again':[round(x, 3) for x in log.get('again', [])], 'errs':log.get('errs', [])[:3] }
    # contact strip: 13 across, every 0.5 s
    th = [fs[i] for i in range(0, len(fs), 10)]
    W, H = 256, 160; cols = 13; rows = (len(th) + cols - 1) // cols
    sh = Image.new('RGB', (cols * (W + 4), rows * (H + 20)), (255, 255, 255)); dr = ImageDraw.Draw(sh)
    for k, f in enumerate(th):
        x = (k % cols) * (W + 4); y = (k // cols) * (H + 20)
        sh.paste(Image.open(os.path.join(d, f)).convert('RGB'), (x, y + 18)); dr.text((x + 2, y + 1), '%.1f' % (int(f[2:7]) / 60), fill=(0, 0, 0), font=font)
    sh.save(os.path.join(D, n + '.contact.png'))
json.dump(out, open(os.path.join(D, 'analysis.json'), 'w'))
for n, v in out.items():
    a = v['act']
    # activity per second
    ps = [round(sum(a[i:i + 20]), 1) for i in range(0, len(a), 20)]
    print(n, 'again', v['again'], v['errs'] or '')
    print('   act/s', ps)
