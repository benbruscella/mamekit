---
name: phone-play-355
description: Phone play (#355, closed 2026-12-27) - what the user confirmed on a real iPhone, and what they turned down
metadata:
  type: project
---

Touch controls shipped in #356, #357, #358 (home page, sound) and #359 (thumb room, open when written).

- Sound on the user's iPhone works since `navigator.audioSession.type = 'playback'` shipped in #358; the user confirmed it on 2026-12-27.
- The user turned down haptics, and any further phone changes for now. That includes the offer to widen the stick's side when the phone is sideways, so the thumb stays off the picture.
- Never done: Add to Home Screen; trying the ColecoVision keypad, computer keyboard, pedals and light gun by touch; measuring speed on a phone.

**Why:** the user tests on a real iPhone (Chrome on iOS) and decides from feel.
**How to apply:** do not re-offer these; wait for the user to raise them. Browser tests: aim at the drawn stick, not the middle of its zone. See [[e2e-webserver-is-the-browser-check]].
