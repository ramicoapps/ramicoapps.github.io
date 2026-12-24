#!/usr/bin/env python3
"""Rebuilds public/press/ramicoapps-press-kit.zip. Store URLs are read from src/data/products.ts (single source of truth)."""
import re, glob, os, zipfile
src = open('src/data/products.ts', encoding='utf-8').read()
play = re.findall(r"play: '([^']+)'", src)
apple_en = re.findall(r"en: '(https://apps\.apple\.com[^']+)'", src)
facts = f"""RamiCoApps - press facts
Studio: RamiCoApps, an independent studio for apps and games.
Contact: ramicoapps@gmail.com

Mishmeret (app): shift tracker and pay calculator. iOS and Android.
  Google Play: {play[0]}
  App Store:   {apple_en[0]}

Cipher Worlds: Morse (game): a game for learning Morse code. iPhone, iPad and Android.
  Google Play: {play[1]}
  App Store:   {apple_en[1]}

Logo: use the mark unchanged. Do not recolour (except the supplied mono versions), stretch, rotate or add effects.
"""
with zipfile.ZipFile('public/press/ramicoapps-press-kit.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(glob.glob('public/brand/*')): z.write(f, 'brand/' + os.path.basename(f))
    z.write('public/press/mishmeret-icon.png', 'icons/mishmeret-icon.png')
    z.write('public/press/cipher-worlds-icon.png', 'icons/cipher-worlds-icon.png')
    z.writestr('press-facts.txt', facts)
print(facts)
