async function read(url, options = {}) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(8500),
    ...options,
  });
  if (!response.ok) throw Error(String(response.status));
  return response;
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
 matchedUser(username:"jainmayukh"){submitStatsGlobal{acSubmissionNum{difficulty count}}}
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
    return { counts, recent: data.recentAcSubmissionList };
  },
  async codeforces() {
    const response = await read(
      "https://codeforces.com/api/user.info?handles=jackspar",
    );
    const { rating, maxRating, rank, maxRank } = (await response.json())
      .result[0];
    if (!Number.isInteger(rating)) throw Error("Missing rating");
    return { rating, maxRating, rank, maxRank };
  },
  async github() {
    // The public calendar exposes intensity levels without requiring a private token.
    const html = await (
      await read("https://github.com/users/Mayukh-Jain/contributions")
    ).text();
    const days = Array.from(
      html.matchAll(/<td\b[^>]*data-date="([\d-]+)"[^>]*data-level="([0-4])"/g),
      (m) => [m[1], Number(m[2])],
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
