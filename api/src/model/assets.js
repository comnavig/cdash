import env from "dotenv";
env.config();
const mongoose = require('mongoose');

var assSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  currency: {
    type: String,
    default: 'naira',
  },
  icon: {
    type: String
  },
 form: {
    type: Array,
    required: true,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('Assets', assSchema);
