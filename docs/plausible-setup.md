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
   | Do people flip the page? | Introduction Viewed → Direction Changed | Whether the flip gets noticed |
   | Do people try the examples? | Introduction Viewed → Example Used → Explanation Viewed | Which step loses people, whether they flipped or not |
   | Explanation first | Explanation Viewed → Example Used | Many people arrive on an explanation from a search, and never see the home page |
   | Do they find Moriel? | Brand Link Visible → Brand Link Clicked | Whether the end of the page does its job |

   **A flip has to be the last step of a funnel.** Plausible counts somebody who flips as two visitors, one on rtl.wtf and one on ltr.wtf, even though the sites share a property. So it can't tell who used an example after a flip, and the total number of visitors counts people who flip twice.

6. Test it in a private window: open ltr.wtf, press **Flip it!**, use a demo on the home page, and open "Why this happens, and the fix". Expect **two** visitors, one on each hostname. The one on ltr.wtf did both steps of the first funnel, and the one on rtl.wtf did all the steps of the second.

**To stop:** delete `COUNT_VISITS` in both Netlify projects and deploy.
