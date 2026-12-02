// Facts of the real run that built game.html, read from the building agent's session log
// (one subagent, 2026-12-02 05:49:04Z to 05:55:15Z). Times are minutes:seconds from its start.
const RUN = {
  prompt: 'Build a tiny browser game in one HTML file: a little robot agent catches coins and dodges bugs before a deadline timer hits zero. Bright arcade look, portrait 1080x1600 canvas, arrow keys and touch. Add an autoplay demo: window.sim(t) draws the frame at t seconds (0 to 14), deterministic, so I can record it. Save it as …\\game.html and test it. Keep it under 8 minutes.',
  minutes: '6 minutes',
  lines: 304,
  steps: [
    { at: '0:52', tool: 'Write', what: 'game.html: the whole game in one file', ok: true },
    { at: '0:53', tool: 'Bash', what: 'check which test tools are on this PC', ok: true },
    { at: '1:01', tool: 'Bash', what: 'run the game logic against a stubbed canvas', ok: true },
    { at: '1:17', tool: 'Bash', what: 'tune difficulty: coin goal 12 → 18', ok: true },
    { at: '1:21', tool: 'Bash', what: 'replay the autopilot and check results', ok: true },
    { at: '3:38', tool: 'Bash', what: 'tune again: coin goal 18 → 20', ok: true },
    { at: '3:38', tool: 'Browser', what: 'open game.html in a real browser', ok: true },
    { at: '4:17', tool: 'Browser', what: 'check sim(t) redraws the same pixels', ok: true },
    { at: '4:29', tool: 'Bash', what: 'take headless Chrome screenshots', ok: true },
    { at: '5:02', tool: 'Read', what: 'look at the screenshot', ok: true },
    { at: '5:16', tool: 'Bash', what: 'move the “BUG!” label: it overlapped “+1”', ok: false },
    { at: '6:11', tool: 'Done', what: 'final report: demo wins with 20 coins', ok: true },
  ],
};
