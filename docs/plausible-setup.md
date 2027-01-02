# Setting up Plausible for rtl.wtf and ltr.wtf

Do this after moriel.tech and the blog are set up ([steps](https://github.com/mooeypoo/moriel.tech/blob/main/docs/plausible-setup.md)). Funnels and event details need the Business plan.

1. In Plausible, press **Add website** and type `rtl.wtf`. Skip the part about installing a script: the site already has the code. Don't add ltr.wtf separately.
2. In Netlify, add `COUNT_VISITS` with the value `on` to **both** projects, `rtlwtf` and `ltrwtf`. Deploy both.
3. In Plausible, site settings → **Goals** → **Add goal**:

   | Type | Path or event name | Display name |
   |---|---|---|
   | Pageview | `/` | `Introduction Viewed` |
   | Custom event | `Direction Changed` | |
   | Custom event | `Example Used` | |
   | Custom event | `Explanation Viewed` | |
   | Custom event | `Brand Link Visible` | |
   | Custom event | `Brand Link Clicked` | |

4. Under **Custom properties**, add `to`, `example`, `kind` and `place`.
5. Under **Funnels**, add these, and keep the order on **Sequential**:

   | Name | Steps | What it helps decide |
   |---|---|---|
   | Do people play? | Introduction Viewed → Direction Changed → Example Used → Explanation Viewed | Which step loses people |
   | Do people try the examples? | Introduction Viewed → Example Used → Explanation Viewed | Many people may try an example without flipping the page first. The funnel above leaves them out |
   | Explanation first | Explanation Viewed → Direction Changed → Example Used | Many people arrive on an explanation from a search, and never see the home page |
   | Do they find Moriel? | Brand Link Visible → Brand Link Clicked | Whether the end of the page does its job |

   To see how many people used an example and never flipped the page that day, ask Claude to query Plausible: has done `Example Used`, has not done `Direction Changed`.

6. Test it in a private window: open ltr.wtf, press **Flip it!**, use a demo on the home page, and open "Why this happens, and the fix". Each step of the first two funnels should go up by one, with **one** visitor.

**To stop:** delete `COUNT_VISITS` in both Netlify projects and deploy.
