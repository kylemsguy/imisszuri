(() => {
  "use strict";

  const CONFIG = {
    statusUrl: "https://api.imisszuri.com/status",
    imagesManifestUrl: "images.json",
    vtuberName: "Zuri",
  };

  function isSafeHttpUrl(value) {
    if (typeof value !== "string") return false;
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function pickRandom(items) {
    if (!Array.isArray(items) || items.length === 0) return null;
    const index = Math.floor(Math.random() * items.length);
    return items[index];
  }

  function formatLocalStartTime(unixSeconds) {
    if (typeof unixSeconds !== "number" || !Number.isFinite(unixSeconds)) {
      return null;
    }
    const date = new Date(unixSeconds * 1000);
    return new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(date);
  }

  function clearElement(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function createBadge(text, withLiveDot) {
    const badge = document.createElement("span");
    badge.className = "status-badge";
    if (withLiveDot) {
      const dot = document.createElement("span");
      dot.className = "live-dot";
      dot.setAttribute("aria-hidden", "true");
      badge.appendChild(dot);
    }
    const label = document.createElement("span");
    label.textContent = text;
    badge.appendChild(label);
    return badge;
  }

  function createStreamLink(title, url) {
    if (isSafeHttpUrl(url)) {
      const link = document.createElement("a");
      link.className = "stream-link";
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = title || "Watch on YouTube";
      return link;
    }
    const fallback = document.createElement("p");
    fallback.className = "status-message";
    fallback.textContent = title || "";
    return fallback;
  }

  function renderThemeAndImage(isLive, manifest) {
    document.body.classList.toggle("is-live", isLive);
    document.body.classList.toggle("is-offline", !isLive);

    const heroEl = document.getElementById("hero-image");
    if (!heroEl || !manifest) return;

    const pool = isLive ? manifest.live : manifest.offline;
    const chosen = pickRandom(pool);
    if (typeof chosen === "string" && chosen.length > 0) {
      heroEl.src = chosen;
      heroEl.alt = isLive
        ? `${CONFIG.vtuberName} is live`
        : `${CONFIG.vtuberName} is offline`;
      heroEl.hidden = false;
    }
  }

  function renderStatus(status) {
    const card = document.getElementById("status-card");
    const scheduleContainer = document.getElementById("schedule-container");
    if (!card || !scheduleContainer) return;

    clearElement(card);
    clearElement(scheduleContainer);
    scheduleContainer.hidden = true;

    if (!status) {
      card.appendChild(createBadge("OFFLINE", false));
      const msg = document.createElement("p");
      msg.className = "status-message";
      msg.textContent = `Unable to reach the status server right now. Check back soon!`;
      card.appendChild(msg);
      return;
    }

    if (status.live) {
      card.appendChild(createBadge("LIVE NOW", true));
      card.appendChild(createStreamLink(status.live.title, status.live.url));
    } else if (status.nextStream) {
      const formattedTime = formatLocalStartTime(status.nextStream.startTime);
      const badgeLabel = formattedTime
        ? `NEXT STREAM · ${formattedTime}`
        : "NEXT STREAM";
      card.appendChild(createBadge(badgeLabel, false));
      card.appendChild(
        createStreamLink(status.nextStream.title, status.nextStream.url)
      );
    } else {
      card.appendChild(createBadge("OFFLINE", false));
      const msg = document.createElement("p");
      msg.className = "status-message";
      msg.textContent = `No upcoming stream scheduled yet. Hang in there!`;
      card.appendChild(msg);
    }

    if (status.scheduleRoom && isSafeHttpUrl(status.scheduleRoom.url)) {
      const schedLink = document.createElement("a");
      schedLink.className = "schedule-link";
      schedLink.href = status.scheduleRoom.url;
      schedLink.target = "_blank";
      schedLink.rel = "noopener noreferrer";
      schedLink.textContent = status.scheduleRoom.title
        ? `Weekly Schedule: ${status.scheduleRoom.title}`
        : "Weekly Schedule Room";
      scheduleContainer.appendChild(schedLink);
      scheduleContainer.hidden = false;
    }
  }

  async function fetchJsonSafe(url) {
    try {
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }

  async function init() {
    const [manifest, status] = await Promise.all([
      fetchJsonSafe(CONFIG.imagesManifestUrl),
      fetchJsonSafe(CONFIG.statusUrl),
    ]);

    const isLive = Boolean(status && status.isLive && status.live);
    renderThemeAndImage(isLive, manifest);
    renderStatus(status);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
