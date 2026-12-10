<p align="center"><img src="tqidrlabs-logo.png" width="96" alt="TQIDr Labs"></p>

# TQIDr Labs Reaction Inviter

**English** | [Français](README.fr.md) | [Español](README.es.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Русский](README.ru.md) | [العربية](README.ar.md)

Chrome extension that invites, from a Facebook Page you manage, the people who reacted to your posts to like the Page. It goes through your posts, opens the reactions window and clicks "Invite" for each person not yet invited.

<p align="center">
  <img src="panneau-en.png" width="420" alt="The extension's settings window" valign="top">
  <img src="popup-en.png" width="300" alt="Progress box shown at the bottom right of Facebook" valign="top">
</p>

> **Independent project.** This extension is not affiliated with, endorsed by or sponsored by Meta or Facebook. "Facebook" is a trademark of Meta Platforms, Inc., used here only to describe what the extension does.

## What's new in version 3: both Facebook interfaces

In early December 2026, Facebook rolled out a new interface for Pages. The "See who reacted to this" bar disappeared from the post feed. Versions 2.x could therefore no longer find the list of reactions, and the run got stuck.

**Version 3 fixes this.** For each post, the extension opens the post's insights page, where the list of reactions is still available. It gets there through the post's view counter or the "See insights and ads" button, whichever Facebook shows. It then processes the list, returns to the feed and moves on to the next post.

**Pages that still have the previous interface keep working.** They follow the same path through the insights. For a post that Facebook provides no insights for, such as some shared Reels, the extension opens the reactions directly from the feed, as earlier versions did.

The extension does not need to know which interface your Page shows. Both cases were tested live on several Pages.

**A more complete display.**

- **Progress panel on Facebook:**
  - the running version is shown in the header;
  - a gauge shows the invitations sent against the chosen maximum;
  - the "Posts" box shows how far the run has got (for example 26 / 27, in progress) and how many posts you skipped;
  - the "Reactions" box shows the progress of the current post (reactions analysed out of the total announced by Facebook) and the session total;
  - the "Skip this post" button abandons the current post and moves on to the next one;
  - the collapsible "Details" section groups posts without reactions, anomalies (their number also shows on the section title), polls skipped for safety and the list of skipped posts, with their links;
  - the "Report" button downloads an anonymized diagnostic of the session, kept even after a page reload.
- **Extension window:**
  - 8 language flags, on two rows;
  - rewritten explanations for each mode;
  - detailed statistics in a "Details" section, collapsed by default.

## Important warning

- Facebook may limit or suspend an account that sends many invitations, and its terms of use restrict automation. **You use this extension at your own risk**, and with moderation. The author is not responsible for the consequences.
- Reasonable goal: **100 invitations per day** (default limit). On busy days 100 already covers a lot of people; on quiet days the extension goes back to older posts.
- Stop at the first restriction message from Facebook.
- The extension does not try to imitate human behavior or to evade detection: it acts on the page you see, visibly, with an adjustable delay.

## How it works

- Two modes: **Whole Page** (automatic run through the feed) or **One post**.
- Interface in **8 languages** (English, French, Spanish, Italian, German, Portuguese, Russian, Arabic): flags at the top of the extension window (by default, Chrome's language).
- Automatic detection, no calibration, whatever the Page's interface.
- Each run re-checks the posts without remembering anything: new reactions may have arrived. People already invited are skipped.
- Safety: no click is sent until the window is recognized as a genuine reactions window; only the "Invite" buttons of that window are clicked. Comment reactions are never opened, and polls are processed without ever touching the vote.

## How to use it

### Whole Page

1. Open your Page on facebook.com, acting as the Page. Close any open Facebook window (messages, notifications, reactions).
2. Click the extension icon, choose the invitation limit (100 by default), then **Start invitations on the Page**.
3. The extension window closes. The run starts with the Page's first post and follows the order of the feed. For each post, the extension opens its insights, then the list of reactions. It selects "All", invites everyone who can be invited, then returns to the feed.
4. Follow the progress in the panel at the bottom right of Facebook. You can move it and collapse it. **Pause**, **Stop** and **Skip this post** are always available.
5. When the limit is reached, **Resume (+N)** adds the same amount and continues from the same place, without starting over.

Keep the Facebook tab visible during the run. In a background tab, Chrome slows the page down and the run progresses much more slowly.

### One post

1. Open the reactions list of the post, not of a comment. Click the reaction emojis under the post or, if your Page does not show them, open the post's insights and click its emojis there.
2. Keep that window open, click the extension icon, then **Start invitations**.
3. The extension selects "All" if needed, scrolls the list to the end and invites everyone who can be invited. This mode's maximum is set in **Advanced settings** (0 = no limit set by the extension).

### Advanced settings

- **Delay between two clicks:** 2,500 ms by default, from 1,000 to 30,000 ms.
- **Maximum for "One post" mode.**
- **Automated control by Claude:** for development tests only. Leave this box unchecked.

### If the extension pauses

The panel always explains the cause and what to do. The most common cases:

- **Another Facebook window is open** (for example the notice that your Page has been updated): close it, then click **Resume**.
- **The reactions window disappeared or changed**: check that it is still open, then click **Resume**.
- **You left the starting Page**: go back to the Page, then click **Resume**.
- **Facebook seems to be limiting invitations**: stop and wait. Insisting may prolong the restriction.

## Installation (developer mode)

1. Download the zip of the latest version from the **Releases** tab (right-hand column) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked**, then choose the folder that contains `manifest.json`.
4. Open your Facebook Page (with Facebook set to one of these 8 languages), click the extension icon, start.

If an older version is installed, disable it first to avoid two instances.

## Privacy

No data is sent over the Internet, and no post or name is stored. Only local settings (delay, limit, chosen language) and the latest anonymized diagnostic report are kept in Chrome.

## Support and diagnostics

If something goes wrong, open the popup, click **"Copy the session diagnostic"** (available even without an error) and paste the result into an *issue*. The report contains counters, technical information (Chrome version, language, window size) and anonymized page structures, with no names, profiles or post texts. Review it before posting.

## Known limitations

- Tested on real Facebook in **English**, **French**, **Spanish**, **Italian**, **German**, **Portuguese**, **Russian** and **Arabic**, with one invitation sent and confirmed in each language. Other Facebook languages are not supported (detection relies on specific labels). Facebook changes its pages often: an update may break detection (the diagnostic helps fix it).
- A post that Facebook provides no insights for, and whose reactions are not shown in the feed, cannot be processed: it is set aside and counted in the anomalies of the "Details" section.

## History

[CHANGELOG.md](CHANGELOG.md) (in French)

## License

[MIT](LICENSE) — © 2026 TQIDr Labs. The TQIDr Labs logo and name remain the property of their author.
