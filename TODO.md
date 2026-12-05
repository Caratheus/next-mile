# Next Mile: to-do list

Tick items off by changing `[ ]` to `[x]`. Order matters: later items often depend on earlier ones.

## Done

- [x] Installable home screen app with name and icon
- [x] Workout detail screen (warm-up, main set, cool-down, why)
- [x] Rearranging workouts within a week, with back-to-back warning
- [x] Project split into index.html, styles.css, data.js, generator.js, app.js, newplan.js, backup.js, account.js
- [x] Plan builder for 5K and 10K (race time, predicted goal, weekly km, workouts per week)
- [x] Varied session library with rules (no repeats, rising difficulty)
- [x] Choose run days and long run day
- [x] Backup and restore
- [x] Sign-in and online saving (Supabase)

## 1. Next up: week grid for choosing days

- [ ] One weekly grid where each day taps through Rest, Easy, Workout, Long run
- [ ] Replace the run-day chips, long run drop-down and workouts-per-week drop-down
- [ ] Only one long run allowed; at least one run day required
- [ ] Warn about back-to-back hard days and workouts next to the long run
- [ ] Update the generator to take the grid directly

## 2. Before inviting friends

- [ ] Short privacy note (what is stored: email and training data)
- [ ] Delete my account button (removes the row and the login)
- [ ] Forgotten-password reset
- [ ] "General guidance, not coaching" notice, plus see a professional for injuries
- [ ] Review the session library: check every level 3 session and anything that looks too hard or easy
- [ ] Check the Supabase email sender works for a second address (spam folder, delivery)

## 3. Design pass (after the week grid)

- [ ] Pick a visual direction (colours, type, spacing, icons)
- [ ] Refine the logo and home screen icon
- [ ] Today, Plan, detail and New plan screens restyled
- [ ] Check dark mode and small phone screens
- [ ] Friendlier empty states and error messages

## 4. Progress and history

- [ ] Past plans saved when a plan finishes
- [ ] Weekly mileage chart: planned vs logged
- [ ] "Finished your 5K, ready for a 10K?" prompt that opens the plan builder
- [ ] "How did it feel" 1-5 rating and a short note on each logged run

## 5. Plan builder improvements

- [ ] Maximum workout length option (needs a duration on each library session)
- [ ] Race-pace reps use the goal time rather than the current equivalent time
- [ ] Full plan preview before starting, not just week 1
- [ ] 10K-specific wording on the session detail screen
- [ ] "I missed a run" button that shifts or trims the week
- [ ] Share a plan with a friend by link

## 6. Garmin (needs approved developer access)

- [ ] Apply to the Garmin Connect Developer Program (developer.garmin.com/gc-developer-program/overview/)
- [ ] Restructure library sessions into steps (warm-up, repeats with distance or time, pace, recovery, cool-down) instead of text
- [ ] Server code in Supabase (Edge Functions) for Garmin sign-in and incoming data
- [ ] Send workouts to the Garmin Connect calendar (Training API)
- [ ] Receive finished runs and show them in the app (Activity API)
- [ ] Per-friend consent screen and a way to disconnect Garmin

## 7. Later and maybe

- [ ] Reminders (limited on phones for home screen apps)
- [ ] Strava connection
- [ ] More distances (half marathon, parkrun-style 5K for beginners)
- [ ] Sync conflict handling when two devices change at once

## Learning goals

- [ ] HTML and CSS basics (MDN "Learn web development")
- [ ] JavaScript fundamentals (javascript.info)
- [ ] Git basics: commit, push, undo a change
- [ ] SQL basics and row level security (Supabase guides)
- [ ] Try one change per session yourself, such as editing a session in `generator.js`
