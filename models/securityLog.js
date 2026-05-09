const mongoose = require("mongoose");

const securityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  ip: {
    type: String
  },
  eventType: {
    type: String
  },
  message: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model("SecurityLog", securityLogSchema);
