// The components that are live on designme.dev (owner, 24 Nov), by their page name (/components/<name>, the registry name).
// Only these are in the library, the sidebar, search, the registry and installs, the sitemap and llms.txt, and every count
// in the copy follows this list; the others stay in the code, unlisted, and their pages send visitors on to /library.
// To make a component live, add its name here and rebuild (tools/site: npm run build, react, astro, pages).
module.exports = [
  'delegation-tree', 'trace-view', 'parallel-agents', 'approval-queue', 'thinking', 'composer', 'context-meter', 'web-search',
  'decision-prompt', 'attachment-tray', 'agent-run-timeline', 'run-cost', 'recurring-jobs', 'reasoning-trail', 'model-picker',
  'permission-gate', 'plan-review', 'event-calendar', 'file-explorer', 'command-palette', 'team-memory', 'inline-text-diff',
  'terminal-stream', 'live-answer', 'step-loader', 'thinking-states', 'source-stack', 'citation-hover-card', 'answer-action-bar',
  'response-versions', 'feedback-sheet', 'tool-connections', 'knowledge-sources', 'run-drawer', 'status-pill',
  // owner, 26 Nov: Toast (the Job toast) and Toast stack launch too
  'toast', 'toast-stack',
  // owner, 27 Nov: from the templates, approved
  'tool-rail', 'zoom-bar', 'action-cards',
  // batch 1, approved (owner, 27 Nov)
  'date-picker', 'set-limit', 'stat-cards', 'form', 'context-menu',
  // batch 2, approved (owner, 28 Nov)
  'tooltip', 'search-input', 'banner', 'comments', 'health-score',
  // batches 3 to 6, approved (owner, 30 Nov)
  'profile-menu', 'meeting-card', 'notifications', 'line-chart', 'segmented-control',
];
