
(function () {
  function scoreField(el, profileKey) {
    const s =
      (el.name || "") +
      " " +
      (el.id || "") +
      " " +
      (el.placeholder || "") +
      " " +
      (el.getAttribute("aria-label") || "");
    const text = s.toLowerCase();
    const key = profileKey.toLowerCase();
    if (text.includes(key)) return 10;
    const parts = key.split(/\s+/);
    let score = 0;
    parts.forEach((p) => {
      if (text.includes(p)) score += 3;
    });
    return score;
  }

  function bestFieldForKey(key) {
    const inputs = Array.from(
      document.querySelectorAll("input, textarea, select")
    );
    let best = null;
    let bestScore = 0;
    inputs.forEach((i) => {
      const sc = scoreField(i, key);
      if (sc > bestScore) {
        best = i;
        bestScore = sc;
      }
    });
    return best;
  }

  window.formDetector = { scoreField, bestFieldForKey };
})();
