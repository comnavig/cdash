import env from "dotenv";
env.config();
const mongoose = require('mongoose');

var rolesSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  permissions: {
    type: Array,
    required: true,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});




module.exports = mongoose.model('Roles', rolesSchema);
