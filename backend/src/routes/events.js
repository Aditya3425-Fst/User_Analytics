const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

/**
 * POST /api/events
 * Receive and store a tracking event (or batch of events)
 */
router.post("/", async (req, res) => {
  try {
    const payload = req.body;

    // Support both single event and batch array
    const events = Array.isArray(payload) ? payload : [payload];

    const validated = [];
    for (const evt of events) {
      const { session_id, event_type, page_url, timestamp, x, y } = evt;

      if (!session_id || !event_type || !page_url) {
        return res.status(400).json({
          error: "session_id, event_type, and page_url are required",
        });
      }

      if (!["page_view", "click"].includes(event_type)) {
        return res.status(400).json({
          error: "event_type must be 'page_view' or 'click'",
        });
      }

      if (event_type === "click" && (x == null || y == null)) {
        return res.status(400).json({
          error: "x and y coordinates are required for click events",
        });
      }

      validated.push({
        session_id,
        event_type,
        page_url,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
        x: event_type === "click" ? Number(x) : null,
        y: event_type === "click" ? Number(y) : null,
        user_agent: evt.user_agent || req.headers["user-agent"] || null,
        viewport_width: evt.viewport_width || null,
        viewport_height: evt.viewport_height || null,
      });
    }

    const inserted = await Event.insertMany(validated);
    return res.status(201).json({
      message: "Events stored successfully",
      count: inserted.length,
      ids: inserted.map((e) => e._id),
    });
  } catch (err) {
    console.error("Error storing event:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/events/sessions
 * List all sessions with their event counts and first/last seen timestamps
 */
router.get("/sessions", async (req, res) => {
  try {
    const sessions = await Event.aggregate([
      {
        $group: {
          _id: "$session_id",
          event_count: { $sum: 1 },
          first_seen: { $min: "$timestamp" },
          last_seen: { $max: "$timestamp" },
          pages_visited: { $addToSet: "$page_url" },
          click_count: {
            $sum: { $cond: [{ $eq: ["$event_type", "click"] }, 1, 0] },
          },
          page_view_count: {
            $sum: { $cond: [{ $eq: ["$event_type", "page_view"] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          session_id: "$_id",
          _id: 0,
          event_count: 1,
          first_seen: 1,
          last_seen: 1,
          pages_visited: 1,
          page_count: { $size: "$pages_visited" },
          click_count: 1,
          page_view_count: 1,
          duration_seconds: {
            $divide: [
              { $subtract: ["$last_seen", "$first_seen"] },
              1000,
            ],
          },
        },
      },
      { $sort: { last_seen: -1 } },
    ]);

    return res.json({ sessions });
  } catch (err) {
    console.error("Error fetching sessions:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/events/sessions/:session_id
 * Fetch all events for a specific session, ordered by timestamp
 */
router.get("/sessions/:session_id", async (req, res) => {
  try {
    const { session_id } = req.params;

    const events = await Event.find({ session_id })
      .sort({ timestamp: 1 })
      .lean();

    if (events.length === 0) {
      return res.status(404).json({ error: "Session not found" });
    }

    return res.json({
      session_id,
      event_count: events.length,
      events,
    });
  } catch (err) {
    console.error("Error fetching session events:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/events/heatmap?page_url=<url>
 * Fetch all click coordinates for a given page URL
 */
router.get("/heatmap", async (req, res) => {
  try {
    const { page_url } = req.query;

    if (!page_url) {
      return res.status(400).json({ error: "page_url query param is required" });
    }

    const clicks = await Event.find(
      { page_url, event_type: "click" },
      { x: 1, y: 1, timestamp: 1, session_id: 1, viewport_width: 1, viewport_height: 1, _id: 0 }
    )
      .sort({ timestamp: -1 })
      .lean();

    return res.json({
      page_url,
      click_count: clicks.length,
      clicks,
    });
  } catch (err) {
    console.error("Error fetching heatmap data:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/events/pages
 * Get list of all unique pages that have been tracked
 */
router.get("/pages", async (req, res) => {
  try {
    const pages = await Event.distinct("page_url");
    return res.json({ pages });
  } catch (err) {
    console.error("Error fetching pages:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
