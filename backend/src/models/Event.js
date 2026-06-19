const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    session_id: {
      type: String,
      required: true,
      index: true,
    },
    event_type: {
      type: String,
      enum: ["page_view", "click"],
      required: true,
    },
    page_url: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    // Click-specific fields
    x: {
      type: Number,
      default: null,
    },
    y: {
      type: Number,
      default: null,
    },
    // Optional metadata
    user_agent: {
      type: String,
      default: null,
    },
    viewport_width: {
      type: Number,
      default: null,
    },
    viewport_height: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// Compound index for heatmap queries (page_url + event_type)
eventSchema.index({ page_url: 1, event_type: 1 });
// Index for session timeline ordering
eventSchema.index({ session_id: 1, timestamp: 1 });

module.exports = mongoose.model("Event", eventSchema);
