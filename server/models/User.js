// server/models/User.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
  googleId: {
    type: String,
    required: true,
    unique: true
  },
  displayName: String,
  email: String,
  profilePhoto: String
});

module.exports = mongoose.model('User', userSchema);