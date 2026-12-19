# IPL Auction

Every year we'd watch the IPL auction and argue about who overpaid for whom. So I built a small version we could actually play: you and your friends each take a franchise, a player comes up, and you bid against each other until the hammer drops.

It runs in the browser. Nobody signs up. One person creates a room, everyone else joins with the code, and that's it.

**Play it here → [iplauction-51v.pages.dev](https://iplauction-51v.pages.dev/)**

---

## How a game goes

**Solo Auction:** Start a one-click eight-lot session with Chennai Super Kings, a ₹25 Cr purse and an eight-second bid clock. For a full field with your own franchise and rules, select **Choose team and rules**. Both modes use the same live auction engine as multiplayer and don’t require an account.

1. Open the site, type your name and tap **Create a live room**.
2. Pick the rules: purse per team, squad size, overseas limit and how long each bid lasts.
3. Send the room code (or the invite link) to your friends. They tap **Join & bid** and pick a team.
4. Hit start. Each player gets a quick intro, then bidding opens.
5. Every bid resets the clock. When it runs out, the player goes to the highest bidder.
6. At the end you get every squad side by side, so the arguing can begin.

Friends who just want to follow along can tap **Watch**. Watchers see every bid as it happens and get their own fan chat and reactions, which players can't see.

## What's in it

- Live rooms for up to 10 teams, synced peer-to-peer
- Empty franchises can be left out or filled with computer bidders
- An auctioneer who calls the bids out loud, plus a live commentary line
- Player intro cards, a rolling bid counter and a SOLD reveal in the winning team's colours
- A small 3D auction hall in the background
- Pause, rejoin if your phone drops, and a solo mode for practice

## Running it yourself

It's plain HTML and JavaScript with no build step. Serve the folder with anything:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. **Play Solo Auction** takes you straight into the eight-lot game. For a shared table, create a room or enter the five-character code under **Play with friends**. The mode chooser uses local artwork and system fonts; it does not connect to a room until you choose one.

One thing to know: the room lives in the host's browser. If the host closes the tab, the room ends for everyone, so the host should keep their screen on.

## How it's put together

| File | What it does |
| --- | --- |
| `index.html` | Initial auction program; readable before JavaScript starts |
| `matchbook.css` | Paper and field-ink lobby, responsive club index, and keyboard/reduced-motion treatments |
| `game.js` | The whole game: rooms, bidding, UI and the 3D hall |
| `three.min.js` | Optional 3D hall, loaded when an auction starts; skipped for reduced motion |
| `peerjs.min.js` | PeerJS, for connecting players without a server |
| `img/` | Player photos |

Players connect directly to the host over WebRTC. PeerJS's public broker only helps them find each other; it doesn't see the game.

## Credits

Player photos are from Wikimedia Commons and used under their Creative Commons licences. Players without a free photo show their initials.

This is a fan project. It isn't connected to the IPL, the BCCI or any franchise.

### Bid timing and sound

- Computer bidders can open a lot on their own. Each franchise weighs squad needs, overseas slots, and cash in reserve before bidding. Rivals can’t extend the bidding clock and step back before the final call. Pausing the auction pauses every bidder.
- Use **Teams** or tap a franchise in the score strip to see signings, prices, remaining purse and overseas slots.
- Use **Commentary** in the auction toolbar to test spoken commentary. Bundled calls play with no voice service; dynamic calls prefer natural device voices when available. Rapid bids do not cut off introductions or sale calls. The on-screen commentary works without audio. **Sound** controls effects. The SOLD fanfare is original and does not use IPL broadcast audio.
- Franchise marks are sourced from the [IPL team directory](https://www.iplt20.com/teams) and served locally to avoid a third-party dependency during play. Marks identify the teams in this unofficial fan game and belong to their respective owners. Initials are shown if a mark fails to load.

### 2027 shortlist

Browse the 295 players from the IPL's [updated 16 December shortlist](https://www.iplt20.com/cms/files/jot2qw8s50z1/1C2rzkzPKzoAooxX6DUxJ2/b633d1609992f6d5e4b1ba340ecf1be2/TATA_IPL_2027_Auction_List_16th_December.pdf). Custom auctions follow the published set order. Quick solo starts with eight players. The simulator uses configurable purses and simulated prices; it does not replay actual winning bids.

Quick-lot introductions and standard calls use bundled Kokoro recordings. Dynamic phrases can use the browser's voice. See [photo and audio credits](credits.html) for attribution. When updating the embedded list, `python tools/extract-2027-roster.py source.pdf roster.json` extracts the public auction fields with PyMuPDF; verify every row and update the generated data block and smoke-test totals.

### Fantasy Draft and voices

The separate Fantasy Draft adds all 184 names on the IPL’s 18 November retention announcement to the 295-player official shortlist. The main auction remains unchanged. Fantasy players have a game-only ₹2 Cr reserve, not a published IPL price. The player browser can filter by list.

Free **Matchday** and **Radio** voice styles use bundled Kokoro commentary. Preview either in **Commentary voices**. Live bid amounts, leading teams, and sale prices use the same selected voice, with no network TTS service. Unrecorded player introductions may use your device’s voice. Captions stay available.

Regenerate the two live-bid sound banks with `python tools/generate-bid-bank.py path/to/voice/bids` from the Kokoro model directory. A bid assembles its exact rupee amount and franchise from the locally shipped clips.
