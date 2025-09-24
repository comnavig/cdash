import env from "dotenv";
env.config();
const mongoose = require('mongoose');

var maturitySchema = new mongoose.Schema({
  parameter: {
    type: String,
    required: true,
    trim: true,
  },
  score: {
    type: Number,
    required: true,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('Maturity', maturitySchema);
