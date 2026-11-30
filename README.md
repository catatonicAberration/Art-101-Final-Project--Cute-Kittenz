# Cute Kittenz Escape Room

A small, single-room escape-room game built with HTML, CSS, and JavaScript.


## How the JavaScript and CSS work

### JavaScript

- `placeKeyBehindPainting()` positions the key and G using the painting's current bounds. `updateKeyVisibility()` reveals the key once the painting no longer covers the clue.
- `startKeyDrag()`, `moveKey()`, and `finishKeyDrag()` handle the pointer-drag lifecycle. `clampKeyPosition()` keeps the key inside `.middle-box`; `startKeyGravity()` and `stepKeyGravity()` make it fall after it is detached.
- `isElementCenterInsideTarget()` and `isElementCenterInsideBounds()` share the drop-target check. `finishKeyDrag()` uses them to open the door or give the ring to the cat.
- `openDoorWithKey()` and `giveRingToCat()` update the game by adding CSS state classes. The painting's click handler animates the painting and then checks whether the key should be revealed.
- The phone section maps keypad buttons to letters with `letterkeys`. Its jQuery click handlers update the display, move between code slots, and check submitted codes; `arrayCheck()` finds a matching code.

### CSS

- `.middle-box` is the positioned container for the room. Its child objects use absolute positioning so their locations are set relative to the room.
- JavaScript adds state classes, and CSS selectors define how those states look: for example, `.key.is-dragging`, `.key.is-used`, `.door.is-open`, `.couch.is-key-hovered`, and `.couch.has-revealed-o`.
- `background-image` rules use local files from `images/`. The thought-bubble image is rotated on `.cat-thought::before`, leaving the O text upright.
- Transitions animate visual changes such as the door opening and the cat's arm appearing. Adjust the CSS state rules to change the visuals without changing the interaction logic.



## Asset credits

- Kenney Emotes Pack(https://kenney.nl/assets/emotes-pack) — text bubble asset
- Kenney Cursor Pixel Pack(https://kenney.nl/assets/cursor-pixel-pack) — cursor asset
- CSS Flip Phone(https://codepen.io/jmpost/pen/JjBGgvx) - Phone Code for reference to help create our phone