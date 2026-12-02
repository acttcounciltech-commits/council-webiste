/* Made by tools/share_previews.py. Events and stories that have their own preview card (share/...). */
window.SHARE = {"events": ["sports-day-2026", "teachers-day-2026", "sih-2026-internal-hackathon", "engineers-day-2026", "coding-marathon", "git-github-workshop", "nss-blood-donation", "genai-masterclass", "ideathon-2027", "sankranti-celebrations", "inter-department-cricket", "tech-expo", "annual-day"], "posts": ["start-with-ai-in-second-year", "my-first-hackathon", "core-jobs-after-engineers-day", "free-tools-for-students", "sih-2026-internal-hackathon-in-photos", "engineers-day-2026", "teachers-day-2026", "sports-day-2026", "awareness-campaign-2026"]};
// The link to hand out: the share page when there is one, otherwise the page itself
window.shareLink = function (kind, slug) {
  var list = kind === "event" ? SHARE.events : SHARE.posts;
  if (list.indexOf(slug) < 0) return location.href;
  return new URL("share/" + kind + "-" + encodeURIComponent(slug) + ".html", location.href).href;
};
