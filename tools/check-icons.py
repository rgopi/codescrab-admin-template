"""Lists icon names used in the given .tsx files that are not in the icon library."""
import re, sys, glob
names = set()
for f in glob.glob('src/icons/categories/*.ts'):
    text = open(f, encoding='utf-8').read()
    names |= set(re.findall(r"^\s*\[\s*'([a-z0-9-]+)'", text, re.M))
    names |= set(re.findall(r"\bname:\s*'([a-z0-9-]+)'", text))
bad = {}
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for n in re.findall(r"""icon(?:=|:\s*)["']([a-z0-9-]+)["']|<Icon[^>]*?name=["']([a-z0-9-]+)["']""", s):
        n = n[0] or n[1]
        if n not in names:
            bad.setdefault(n, set()).add(f.split('/')[-1])
for n, fs in sorted(bad.items()):
    print('MISSING', n, sorted(fs))
print(len(names), 'icons known')
