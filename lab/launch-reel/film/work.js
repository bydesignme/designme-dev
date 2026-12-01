// Where the film's working files go (tile pages, the survey, shots, frames): FILM=<dir>, or launch-reel-film in the temp dir.
// Nothing written there is part of the repo.
const path = require('path'), os = require('os'), fs = require('fs');
const WORK = process.env.FILM || path.join(os.tmpdir(), 'launch-reel-film');
fs.mkdirSync(WORK, { recursive:true });
module.exports = { WORK, REPO:path.resolve(__dirname, '../../..') };
