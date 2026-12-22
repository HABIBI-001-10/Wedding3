# The Eternal Vow · Visual review

## Opening scene

The new composition places the names and date in open sky. The knight, horse, single rose and castle form a diagonal across the meadow. The portrait treatment moves the couple’s names above the illustration so guests can read the date without scrolling.

![Updated invitation on desktop](review/desktop.webp)

| Original desktop after the intro | Updated desktop |
| --- | --- |
| ![Original desktop](review/before-desktop.webp) | ![Updated desktop](review/desktop.webp) |

| Original phone after opening | Updated phone with reduced motion | First chapter on phone |
| --- | --- | --- |
| ![Original phone](review/before-phone.webp) | ![Updated phone](review/phone.webp) | ![The Quiet Horizon](review/valley.webp) |

The original phone capture shows a moment during the reveal. On the updated page, guests can see the couple and date immediately. The sound control is separate from the invitation button.

## Priorities from the browser audit

| Priority | What appeared in the original | What changed |
| --- | --- | --- |
| 1 | The names, tagline and date crossed the horse and landscape, making lighter text hard to read. The picture stopped above a white strip. | Separate desktop and portrait artwork fills the opening. HTML text, a readable date and a burgundy action occupy the quiet part of the frame. |
| 2 | The nearest blooms showed harsh black and white patches, angular leaves and disconnected stems. | Curved petal surfaces form three bloom stages. The flower head and stem use a common wind phase. Surface relief, directional backlighting and a petal texture soften the highlights. |
| 3 | The foreground petals could dominate the scene and interrupt reading. | The wind follows scroll position in both directions. The largest petals pass near the camera during the reveal and the gust eases when scrolling stops. |
| 4 | Guests needed a clearer route from the opening to the details and RSVP. | A compact navigation bar links to the story, invitation, details, gallery and RSVP. The first quotation sits in the sky. Later text sits on ivory beside the garden. |
| 5 | The enhanced scene depended on graphics support, and sound could restart after muting. | The invitation loads independently of WebGL. Reduced motion skips the canvas and sticky transition. Sound starts only on request. |

## The wind and the garden

![Petals partway through the landscape change](review/transition.webp)

![The garden and the couple’s story](review/garden.webp)

The opening uses two generated still illustrations, one for each orientation. The knight, horse, armour, fabric and castle are part of the artwork. They have no animated skeletons, simulated cloth or independent reflections. The existing later landscapes and portraits remain in use. The close flowers, foliage, grass and drifting petals use Three.js meshes. A spline controls the foreground camera while the two landscapes overlap during the opening. Later chapters use the existing page flow and parallax.

## Verification

Run `npm ci`, then `npm run build` and `npm run preview` from the project folder.

- In Chromium, open the invitation, reverse the scroll and follow the crest back to the top. Repeat with WebGL disabled. The chapter links should land below the navigation.
- In phone emulation, enable reduced motion. Check that the content remains accessible without a canvas, toggle sound twice and open the mobile menu.
- Check the countdown, map destination and calendar file. The configured ceremony is on 18 September 2027 from 16:00 to 22:00 in Europe/London.
- Use the arrow keys and Escape in the gallery. Try an empty RSVP, accept for two, decline and clear the local responses.

The production build and browser checks used simulated screen sizes, including 320, 390, 820, 1024 and 1366 pixels wide. Software WebGL captures show composition and rendering only. FPS on physical phones and dedicated GPUs remains unverified.

**Before sharing with wedding guests**, replace the sample couple, event and venue in [weddingConfig.ts](../src/config/weddingConfig.ts). The existing frontend-only RSVP stores entries in each visitor’s browser. The couple receives no responses from it.
