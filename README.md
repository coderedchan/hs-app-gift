# MemoryQuest — The Coastal Atlas

A five-chapter storybook gift from Jules to Rowan. Both people, the photographs, the invitation and the memories are fictional sample content. The interactive atlas, story branches, photo-strip puzzle and keepsake journal work without an API key.

## Run

Use Node 22.12 or later. With npm installed, run:

```sh
npm install
npm run dev
```

Open port 3000. For the production server, run `npm run build` and `npm start`. Run `npm test` for puzzle, API and companion regression checks.

## Personalize

Edit `content/adventure.json`. Replace the recipient, sender, welcome, letter, invitation, chapter stories, clues, accepted answers and route notes. Keep the five puzzle types in order. Replace the sample photographs and illustrations in `public/`. If you change a puzzle image, update its strip descriptions or object regions in `src/Chapter.tsx` to match it. The shelf uses a three-column, two-row layout. Update the edition ID when preparing a different gift so each recipient starts with a fresh journal on the same browser.

Set `sample` to false for a real edition. Set each chapter’s `verified` flag after confirming its details. The companion contacts the model only for sample or verified chapters. All content in a published edition, including photos and the letter, can be read by anyone with access to the app. Progress and route discoveries are stored on the player’s browser.

## Companion and publishing

Import the source ZIP into Replit. The included `.replit` config defines the development and production commands and port mapping. If using the AI companion, add `OPENAI_API_KEY` under Replit Secrets for the running app and deployment. `OPENAI_MODEL` can optionally override the default model. The browser calls the Express endpoint and never receives the key. For model-assisted interactions the server sends only the current chapter context, progress and submitted answer. Preset answers and structured puzzles are checked locally. On timeouts, invalid responses or missing credentials, authored hints and aliases remain available.

Run the app, then publish the autoscale deployment. Check the public URL in a signed-out desktop browser and a phone browser. Play each route and reopen the journal after a reload. The project workflow is in `guideline/`.
