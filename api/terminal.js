async function read(url, options = {}) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(8500),
    ...options,
  });
  if (!response.ok) throw Error(String(response.status));
  return response;
}

function submissionDays(raw) {
  if (!raw) return null;
  const counts = JSON.parse(raw);
  if (!counts) return null;
  const today = new Date();
  const start = Date.UTC(today.getUTCFullYear(), 0, 1);
  const days = [];
  for (let time = start; time <= today.getTime(); time += 86400000) {
    const count = counts[time / 1000] ?? 0;
    const level = count >= 10 ? 4 : count >= 5 ? 3 : count >= 2 ? 2 : count;
    days.push([new Date(time).toISOString().slice(0, 10), level, count]);
  }
  return days;
}

const feeds = {
  async leetcode() {
    const response = await read("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0",
      },
      body: JSON.stringify({
        query: `{
 matchedUser(username:"jainmayukh"){submissionCalendar profile{ranking} userCalendar{streak totalActiveDays}
 submitStatsGlobal{acSubmissionNum{difficulty count submissions} totalSubmissionNum{difficulty submissions}}}
 userContestRankingHistory(username:"jainmayukh"){attended ranking rating problemsSolved totalProblems contest{title startTime}}
 userContestRanking(username:"jainmayukh"){attendedContestsCount rating globalRanking topPercentage}
 recentAcSubmissionList(username:"jainmayukh", limit:5){title titleSlug timestamp}
 }`,
      }),
    });
    const { data } = await response.json();
    const counts = Object.fromEntries(
      data.matchedUser.submitStatsGlobal.acSubmissionNum.map((x) => [
        x.difficulty,
        x.count,
      ]),
    );
    if (!Number.isInteger(counts.All)) throw Error("Missing stats");
    const {
      profile,
      userCalendar,
      submitStatsGlobal: stats,
    } = data.matchedUser;
    const all = (rows) =>
      rows?.find((row) => row.difficulty === "All")?.submissions;
    return {
      counts,
      ranking: profile?.ranking,
      calendar: userCalendar,
      submissionDays: submissionDays(data.matchedUser.submissionCalendar),
      contest: data.userContestRanking,
      contests: data.userContestRankingHistory
        ?.filter((row) => row.attended && row.ranking > 0)
        .sort((a, b) => b.contest.startTime - a.contest.startTime)
        .map(({ contest, rating, problemsSolved, totalProblems }) => ({
          title: contest.title,
          date: new Date(contest.startTime * 1000).toISOString().slice(0, 10),
          rating: Math.round(rating),
          problemsSolved,
          totalProblems,
        })),
      accepted: all(stats.acSubmissionNum),
      submitted: all(stats.totalSubmissionNum),
      recent: data.recentAcSubmissionList,
    };
  },
  async codeforces() {
    const [response, history] = await Promise.all([
      read("https://codeforces.com/api/user.info?handles=jackspar"),
      read("https://codeforces.com/api/user.rating?handle=jackspar")
        .then((r) => r.json())
        .then((x) => x.result)
        .catch(() => null),
    ]);
    const { rating, maxRating, rank, maxRank } = (await response.json())
      .result[0];
    if (!Number.isInteger(rating)) throw Error("Missing rating");
    return {
      rating,
      maxRating,
      rank,
      maxRank,
      history: history?.map(
        ({ contestId, contestName, rank, oldRating, newRating }) => ({
          contestId,
          contestName,
          rank,
          oldRating,
          newRating,
        }),
      ),
    };
  },
  async github() {
    // The public calendar exposes intensity levels without requiring a private token.
    const html = await (
      await read("https://github.com/users/Mayukh-Jain/contributions")
    ).text();
    // Match labels by cell ID because the calendar is grouped by weekday.
    const labels = new Map(
      Array.from(
        html.matchAll(
          /<tool-tip\b[^>]*for="(contribution-day-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi,
        ),
        (m) => [m[1], m[2] === "No" ? 0 : Number(m[2].replaceAll(",", ""))],
      ),
    );
    const days = Array.from(
      html.matchAll(
        /<td\b[^>]*data-date="([\d-]+)"[^>]*data-level="([0-4])"[^>]*>/g,
      ),
      (m) => [
        m[1],
        Number(m[2]),
        labels.get(m[0].match(/\bid="([^"]+)"/)?.[1]),
      ],
    ).sort(([a], [b]) => a.localeCompare(b));
    if (!days.length) throw Error("Missing calendar");
    return { days };
  },
};
export default async function terminal(req, res) {
  const source = new URL(req.url, "http://localhost").searchParams.get(
    "source",
  );
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "GET" || !Object.hasOwn(feeds, source)) {
    res.writeHead(400);
    res.end("{}");
    return;
  }
  try {
    const data = await feeds[source]();
    res.setHeader(
      "Cache-Control",
      "public, max-age=60, s-maxage=900, stale-while-revalidate=3600",
    );
    res.end(JSON.stringify(data));
  } catch {
    res.writeHead(502);
    res.end('{"error":"Feed unavailable"}');
  }
}
