# Notes app

## Commands
- Install: `npm ci`
- One test: `node --test test/notes.test.js`
- All tests: `npm test`

## Rules
- Notes are stored as UTC timestamps; convert only in `src/format.js`.
- Pushing to main is blocked by a hook; open a pull request.
