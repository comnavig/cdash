import env from "dotenv";
env.config();
const mongoose = require('mongoose');

var socialSchema = new mongoose.Schema({
  type: {
    type: String
  },
  data: {
    type: Object
  },
  otherData: {
    type: Object,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('Social', socialSchema);
