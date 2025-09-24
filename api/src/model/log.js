import env from "dotenv";
env.config();
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var logSchema = new mongoose.Schema({
  user: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  name: {
    type: 'String',
    required: true,
  },
  module: {
    type: 'String',
    required: true,
  },
  action: {
    type: 'String',
    required: true,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('Logs', logSchema);
