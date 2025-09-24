import env from "dotenv";
env.config();
const mongoose = require('mongoose');

var formSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  value_type: {
    type: String,
    enum : ['textinput','number', 'amount', 'dropdown', 'file', 'userlist', 'date'],
    default: 'textinput',
    required: true,
  },
  required: {
    type: Boolean,
  },
  currency: {
    type: String,
    enum : ['naira','dollar'],
  },
  percentage: {
    type: Boolean,
  },
  chart: {
    type: Boolean,
  },
  values: {
    type: Array,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('Forms', formSchema);
