# BidXI · IPL Mini Auction

Every year we'd watch the IPL auction and argue about who overpaid for whom. So I built a small version we could actually play: you and your friends each take a franchise, a player comes up, and you bid against each other until the hammer drops.

It runs in the browser. Nobody signs up. One person creates a room, everyone else joins with the code, and that's it.

**Play it here → [iplmini-live.netlify.app](https://iplmini-live.netlify.app)**

---

## How a game goes

1. Open the site, type your name and select **Create live room**.
2. Pick the rules: purse per team, squad size, overseas limit and how long each bid lasts.
3. Send the room code (or the invite link) to your friends. They choose **Join room**, enter the code, tap **Join & bid** and pick a team.
4. Hit start. Each player gets a quick intro, then bidding opens.
5. Every bid resets the clock. When it runs out, the player goes to the highest bidder.
6. At the end you get every squad side by side, so the arguing can begin.

Friends who just want to follow along can choose **Join room → Watch auction**. Watchers see every bid as it happens and get their own fan chat and reactions, which players can't see.

## What's in it

- Live rooms for up to 10 teams, synced peer-to-peer
- Empty franchises can be left out or filled with computer bidders
- An auctioneer who calls the bids out loud, plus a live commentary line
- Player intro cards, a rolling bid counter and a SOLD reveal in the winning team's colours
- A small 3D auction hall in the background
- Pause, automatic reconnect, a live bid log, and a solo mode for practice

## Commentary

Open the microphone button to preview an English voice, adjust speed or switch to Highlights. The automatic announcer prefers natural-sounding voices when the browser offers them, with a preference for Indian English among similar options. Voice availability and quality vary by browser. Captions work without a speech engine.

During a live auction the host can select **Commentate live** to speak to all participants, including spectators. This requires HTTPS or localhost and microphone permission. Only the host sends audio. The game does not record it. Microphone audio continues during pauses. Select **Mic live · Stop** to finish broadcasting. Muting your speakers only controls what you hear.

The live commentary stream uses an additional direct connection per listener. A guest can tap **Hear host** if autoplay is blocked. Automatic calls resume when the host stops. The room owner needs sufficient upload bandwidth for the number of people listening.

## Running it yourself

It's plain HTML and JavaScript with no build step. Serve the folder with anything:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

One thing to know: the room lives in the host's browser. If the host closes the tab, the room ends for everyone, so the host should keep their screen on.

## Live room behavior

The host checks the current player, event number, displayed amount, deadline, team and budget for every bid. When two people tap the same price, only the first valid bid reaches the auction ledger. The second bidder can review the new price before trying again.

A refresh during bidding can restore your seat if you rejoin from the same tab with the same code. The secret stays in session storage and is sent only to the host. In the lobby, a disconnect releases your pick. Keep the host tab open and active. Browser throttling, the public PeerJS broker and network restrictions can affect live rooms. Everyone needs this version of the game to join the same room.

## Tests

Run these from the project folder with Node.js.

```sh
node auction.test.cjs
node rooms.test.cjs
```

For a browser check, install Playwright locally and run the following commands. The test uses Chromium data channels with a local signaling stub. It exercises solo play, live microphone delivery with synthetic test audio, mute and stop, live bids, spectator chat, pause, rejoining after a reload and settlement. It does not call the public broker.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node browser.test.cjs
```

## How it's put together

| File | What it does |
| --- | --- |
| `index.html` | The page that loads everything |
| `auction.css` | Responsive screens and reduced-motion styles |
| `batter.webp` | Original generated cover illustration |
| `game.js` | The whole game: rooms, bidding, UI and the 3D hall |
| `three.min.js` | three.js, for the 3D scene |
| `peerjs.min.js` | PeerJS, for connecting players without a server |
| `img/` | Player photos |

Players connect directly to the host over WebRTC. PeerJS's public broker only helps them find each other; it doesn't see the game.

## Credits

Player photos are from Wikimedia Commons and used under their Creative Commons licences. Players without a free photo show their initials.

This is a fan project. It isn't connected to the IPL, the BCCI or any franchise.

Franchise logos come from the [IPL team directory](https://www.iplt20.com/teams). Team names and marks belong to their respective owners.
