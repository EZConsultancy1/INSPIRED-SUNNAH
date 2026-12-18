TAUGHT TO TEACH: THE INSPIRED MODEL IN LIGHT OF THE QUR'ANIC AND PROPHETIC METHODOLOGY
Live, gamified 45-minute PD workshop (17 stations) with its own live room. No Supabase, no keys.

WHAT IS IN THIS FOLDER
  index.html    The workshop: presenter screen, participant phones and solo mode.
  server.js     The live room for servers that run Node.js (version 18 or later). No npm install needed.
  api.php       The live room for ordinary PHP web hosting (PHP 7 or later, e.g. cPanel).
  package.json  Lets Node hosting services start the app automatically ("npm start").
You need EITHER server.js OR api.php, not both. index.html works with either.

OPTION A: A SERVER WITH NODE.JS (a VPS, a university server, Render, Railway, Fly.io ...)
  1. Upload the whole folder.
  2. Run:  node server.js        (or: npm start)
  3. Open http://your-server:3000   (set the PORT environment variable to use another port)
  On hosting services, choose "Node" and the start command "npm start".

OPTION B: ORDINARY PHP WEB HOSTING (cPanel, Plesk, most university and school web space)
  1. Upload index.html and api.php to the same folder (for example public_html/workshop/).
  2. Open https://your-site/workshop/
  Nothing else to install: rooms are stored as small temporary files on the server.

NOT SUITABLE FOR THE LIVE ROOM: static-only hosts such as GitHub Pages or Netlify Drop. They can
show the page, and "Play on my own" works there, but they cannot run server.js or api.php.

OPTIONAL SETTINGS (index.html, near the top, "EDIT THESE VALUES"):
  presenterPin  unlocks the presenter controls (currently: iqra)
  soloSecret    any words of your own; today's 4-digit "Play on my own" PIN is made from them
  api           leave as "api.php" (both server.js and api.php answer at that address)

ON THE DAY
  1. On the projector laptop open the page, tap "I'm the presenter", enter the PIN, "Start a new session".
  2. Participants open the same address on their phones, type the room code, their name and a team name
     (maximum 5 per team). Answers reach the presenter's screen within 2-3 seconds.
  3. "Next" moves on and starts the activity timer; "Go through answers" reveals and starts the answers
     timer. An alarm sounds at zero ("Sound on/off" mutes it). The top bar shows the 45-minute clock.
  4. Today's solo PIN is shown in the presenter box and side panel, for anyone who can't join live.

Test once with one phone the day before.
