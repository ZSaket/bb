const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  airtableId: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
  },
  name: String,
  accessToken: {
    type: String,
    required: true,
  },
  refreshToken: String,
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);