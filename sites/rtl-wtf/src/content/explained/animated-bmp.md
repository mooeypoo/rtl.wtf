---
title: The animated BMP
description: BMP pictures can't move. This one dances, thanks to one invisible character in its file name.
---

BMP is an old picture format, and BMP pictures don't move. So how is this one called `fig.bmp`?

::gif[An animated image of a dancing cat]{file=pmb}

It isn't, really. It's an ordinary GIF, and its name is `pmb.gif`. Read that backwards.

## The trick

The file name starts with a character you can't see. It's called RIGHT-TO-LEFT OVERRIDE, and it tells the computer to show everything after it from right to left, English letters included.

| The file name | How it looks |
|---|---|
| Without it | <bdi dir="ltr"><code>pmb.gif</code></bdi> |
| With it | <bdi dir="ltr"><code>&#x202E;pmb.gif</code></bdi> |

Both rows have the same letters in the same order. Only the way they're shown is different, so the computer still knows that it's a GIF, and plays it.

## Make your own

I showed this in my talk at [linux.conf.au in 2016](https://moriel.tech/talks/wait-tahw), with this short Python script. You can use any language, as long as you put the character before the name.

```python
#!/usr/bin/env python
import shutil
shutil.copy("pmb.gif", u"\u202Epmb.gif")
```

## It's less funny in an email

People have used the same trick to make a program look like a document. A file called `March 25 \u202Excod.scr` shows up as `March 25 rcs.docx`, and opening it runs the program. That example is from [MITRE ATT&CK](https://attack.mitre.org/techniques/T1036/002/), a public list of the ways attackers work.
