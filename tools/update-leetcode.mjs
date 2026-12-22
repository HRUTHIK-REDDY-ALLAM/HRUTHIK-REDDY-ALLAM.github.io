/*
  Refreshes js/leetcode-data.js from the public LeetCode profile.
  Run it from the project folder whenever the numbers should change:

      node tools/update-leetcode.mjs

  It only reads public profile data. No login, no packages to install.
*/
import { writeFileSync } from 'node:fs';

const USERNAME = 'hruthikreddyallam';
const FILE = new URL('../js/leetcode-data.js', import.meta.url);

const QUERY = `query ($name: String!) {
  matchedUser(username: $name) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    tagProblemCounts {
      advanced { tagName problemsSolved }
      intermediate { tagName problemsSolved }
      fundamental { tagName problemsSolved }
    }
  }
  userContestRanking(username: $name) { attendedContestsCount topPercentage totalParticipants }
  userContestRankingHistory(username: $name) {
    attended rating ranking problemsSolved contest { title startTime }
  }
}`;

const answer = await fetch('https://leetcode.com/graphql/', {
  method: 'POST',
  headers: { 'content-type': 'application/json', referer: 'https://leetcode.com/' },
  body: JSON.stringify({ query: QUERY, variables: { name: USERNAME } }),
});
if (!answer.ok) stop(`LeetCode answered with status ${answer.status}. Try again in a few minutes.`);
const { data } = await answer.json();
if (!data?.matchedUser || !data.userContestRanking) stop(`No public contest profile found for "${USERNAME}".`);

const count = (level) => data.matchedUser.submitStatsGlobal.acSubmissionNum.find((x) => x.difficulty === level).count;
const topics = Object.values(data.matchedUser.tagProblemCounts).flat()
  .sort((a, b) => b.problemsSolved - a.problemsSolved).slice(0, 8);
const contests = data.userContestRankingHistory.filter((c) => c.attended)
  .sort((a, b) => a.contest.startTime - b.contest.startTime);

// Contest days are written as they fall in India
const day = (seconds) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(seconds * 1000));
const today = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());
const text = (value) => `'${String(value).replace(/[\\']/g, '\\$&')}'`;
const list = (rows) => rows.map((row) => `    [${row.join(', ')}]`).join(',\n');

writeFileSync(FILE, `/*
  LeetCode numbers for the "Problem solving" section, from leetcode.com/u/${USERNAME}.
  This file is written by tools/update-leetcode.mjs. To refresh it, run:

      node tools/update-leetcode.mjs

  Each contest is [date, name, rating after it, rank in it, problems solved out of 4].
*/
window.LEETCODE = {
  asOf: ${text(today)},
  solved: { easy: ${count('Easy')}, medium: ${count('Medium')}, hard: ${count('Hard')} },
  contestCount: ${data.userContestRanking.attendedContestsCount},
  topPercent: ${data.userContestRanking.topPercentage},
  ratedPeople: ${data.userContestRanking.totalParticipants},
  topics: [
${list(topics.map((t) => [text(t.tagName), t.problemsSolved]))}
  ],
  contests: [
${list(contests.map((c) => [text(day(c.contest.startTime)), text(c.contest.title.replace(' Contest', '')), +c.rating.toFixed(1), c.ranking, c.problemsSolved]))}
  ]
};
`);
console.log(`Updated: ${count('All')} problems, ${contests.length} contests in the chart, rating ${Math.round(contests.at(-1).rating)}, as of ${today}.`);

function stop(message) {
  console.error(message);
  process.exit(1);
}
