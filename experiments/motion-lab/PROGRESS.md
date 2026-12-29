# Collection checks

The first six studies are preserved in [413088c0](https://github.com/youqing-tju/daylight-widget/commit/413088c0d8df70d4f9af44b6888ddbc8c3f5bd70). Numbering in the [index](CATALOG.md) stays stable as the collection grows. A row below counts only registered, working studies. Open a category to compare the default, an intermediate spring sample and the result of one command. These sheets render deterministic model snapshots. The browser tests exercise the interactive page separately.

| Batch | Contact sheet | New | Running total | Browser checks on this category | Model suite |
| --- | --- | ---: | ---: | --- | --- |
| [01](https://github.com/youqing-tju/daylight-widget/commit/d2f6fbae22a85b2d32132f8a79b7b67ef3921593) | [Tactile](preview/tactile.jpg) | 9 | 15 | 10 passed | 24 passed |
| [02](https://github.com/youqing-tju/daylight-widget/commit/d3225f98a237a292db0b6d73d3f540705bd08583) | [Controls](preview/controls.jpg) | 9 | 24 | 10 passed | 34 passed |
| [03](https://github.com/youqing-tju/daylight-widget/commit/e44f936e22a5b4d3881a7301b0b38fafbb0123ed) | [Transitions](preview/transitions.jpg) | 10 | 34 | 10 passed | 45 passed |
| [04](https://github.com/youqing-tju/daylight-widget/commit/8c40b463a71f434f7a0064b4654ccb1ae9cbec7a) | [Workspace](preview/workspace.jpg) | 9 | 43 | 10 passed | 55 passed |
| [05](https://github.com/youqing-tju/daylight-widget/commit/111d5a1eabf04afba430a273eb2fe2f5fb7381e6) | [Navigation](preview/navigation.jpg) | 9 | 52 | 10 passed | 65 passed |
| [06](https://github.com/youqing-tju/daylight-widget/commit/6b7098120f22c871afb164125c3ad2a435c2967a) | [Feedback](preview/feedback.jpg) | 10 | 62 | 10 passed | 76 passed |
| [07](https://github.com/youqing-tju/daylight-widget/commit/bee406e199b69cc70e5d06d865e6e4bfb111aeab) | [Physics](preview/physics.jpg) | 10 | 72 | 10 passed | 87 passed |
| [08](https://github.com/youqing-tju/daylight-widget/commit/9ffcd0817b40db064958010b3877312d329aa435) | [Pixels](preview/pixels.jpg) | 9 | 81 | 10 passed | 97 passed |
| [09](https://github.com/youqing-tju/daylight-widget/commit/4bb24424cc111b5bccb018921a6f9038fe9f72e0) | [Atmosphere](preview/atmosphere.jpg) | 9 | 90 | 10 passed | 107 passed |
| [10](https://github.com/youqing-tju/daylight-widget/commit/70c1a0f97ae5193a5b844e4116ff0055d6302958) | [Playground](preview/playground.jpg) | 10 | 100 | 10 passed | 118 passed |

## What was checked

The paint probe exercises both palettes and both parameter limits on one reusable canvas. It checks finite drawing coordinates, save/restore balance, distinct initial renders, and different pixels at the two extreme values of each added control. At the navigation checkpoint it drew 3,556 frames for 52 studies.

Each batch uses Chromium 152 on Linux. The collection test opens real captions, starts movement, reads trace frames, compares final canvas pixels with reduced motion, checks keyboard activation, cancels a drag with Escape and changes the palette and final parameter. It checks filtering, saved selections, empty results, page boundaries, deep links, disposal and an idle interval. Node tests cover retargeting, invalid inputs, all integer stops and parameter extremes. The first batch also passed the six original desktop and mobile browser scenarios, including system motion preference changes and hidden tab handling.

A first contact sheet showed a sliver of the sample code behind the closed zipper. A second clip now bounds the reveal to the left of the head. The test data is fictional. No actual security, device or calendar action occurs.

An early Pendulum bookmark kept moving for longer than the seven-second simulation limit after 80 rapid retargets at the longest period. The follower now has a higher natural frequency and damping ratio. The limit and test inputs were retained.

## Reproduce

Use the optional test environment in [verification](VERIFICATION.md). Run from this directory. Pass `--executable /path/to/chromium` to use a locally installed browser. Remove `--group Tactile` to include the entire collection.

```sh
node --test tests/*.test.cjs
node tools/catalog.cjs
python3 -B tests/browser.py
python3 -B tests/collection.py --group Tactile
python3 -B tests/paint.py
python3 -B tests/sheets.py --group Tactile --output /tmp/aria-sheets
```

These are browser experiments. Draw timings exclude compositing. No Windows build, power budget or in-game FPS was measured.
