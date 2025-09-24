import env from "dotenv";
env.config();
const mongoose = require('mongoose');

var socialSetSchema = new mongoose.Schema({
  type: {
    type: String,
    enum : ['twitter','facebook', 'linkedin'],
  },
  data: {
    type: Object
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('SocialSetup', socialSetSchema);
