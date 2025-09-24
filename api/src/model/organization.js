import env from "dotenv";
env.config();
const mongoose = require('mongoose');

var orgSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  logo: {
    type: String,
  },
  color: {
      type: String,
  },
  address: {
    type: String,
  },
  superAdmin: {
    type: Boolean,
    default: false,
  },
  activated: {
    type: Boolean,
    default: true,
  },
  currency: {
    type: String,
    enum : ['naira','dollar'],
    default: 'naira'
  },
  turnOvers: {
    type: Array,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('Organization', orgSchema);
