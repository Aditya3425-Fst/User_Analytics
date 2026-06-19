/**
 * CausalFunnel Analytics Tracker
 * --------------------------------
 * Drop this script on any webpage to start tracking page_view and click events.
 *
 * Usage:
 *   <script src="tracker.js" data-api="http://localhost:4000/api/events"></script>
 */
(function (window, document) {
  "use strict";

  // ── Config ────────────────────────────────────────────────────────────────
  var scriptTag =
    document.currentScript ||
    document.querySelector("script[data-api]");

  var API_ENDPOINT =
    (scriptTag && scriptTag.getAttribute("data-api")) ||
    "http://localhost:4000/api/events";

  // ── Session ID ────────────────────────────────────────────────────────────
  function getOrCreateSessionId() {
    var KEY = "cf_session_id";
    var sid = localStorage.getItem(KEY);
    if (!sid) {
      sid = "sess_" + generateUUID();
      localStorage.setItem(KEY, sid);
    }
    return sid;
  }

  function generateUUID() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  var SESSION_ID = getOrCreateSessionId();

  // ── Page URL (strip hash so anchor links don't create new "pages") ────────
  function getPageUrl() {
    return window.location.origin + window.location.pathname + window.location.search;
  }

  // ── Send event via fetch (reliable, works in all modern browsers) ─────────
  function sendEvent(payload) {
    var body = JSON.stringify(payload);

    // Primary: fetch with keepalive (works on page unload too)
    if (typeof fetch !== "undefined") {
      fetch(API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true,
      }).catch(function (err) {
        console.warn("[CausalFunnel] Failed to send event:", err.message);
      });
      return;
    }

    // Fallback: XHR for very old browsers
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("POST", API_ENDPOINT, true);
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.send(body);
    } catch (e) {
      console.warn("[CausalFunnel] XHR failed:", e.message);
    }
  }

  function buildBaseEvent(type) {
    return {
      session_id: SESSION_ID,
      event_type: type,
      page_url: getPageUrl(),
      timestamp: new Date().toISOString(),
      user_agent: navigator.userAgent,
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight,
    };
  }

  // ── Track page_view ───────────────────────────────────────────────────────
  function trackPageView() {
    sendEvent(buildBaseEvent("page_view"));
  }

  // ── Track clicks ──────────────────────────────────────────────────────────
  function trackClick(e) {
    var evt = buildBaseEvent("click");
    evt.x = e.clientX;
    evt.y = e.clientY;
    sendEvent(evt);
  }

  // ── Attach listeners ──────────────────────────────────────────────────────
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", trackPageView);
  } else {
    trackPageView();
  }

  document.addEventListener("click", trackClick, true);

  // Handle SPA navigation via History API
  (function patchHistory() {
    var _pushState = history.pushState;
    var _replaceState = history.replaceState;
    history.pushState = function () {
      _pushState.apply(this, arguments);
      trackPageView();
    };
    history.replaceState = function () {
      _replaceState.apply(this, arguments);
      trackPageView();
    };
    window.addEventListener("popstate", trackPageView);
  })();

  // Expose for debugging
  window.__CF_SESSION_ID = SESSION_ID;
  console.log("[CausalFunnel] Tracker ready | session:", SESSION_ID, "| api:", API_ENDPOINT);
})(window, document);
