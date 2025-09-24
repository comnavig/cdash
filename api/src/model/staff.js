import env from "dotenv";
env.config();
const mongoose = require('mongoose');
// const Schema = mongoose.Schema;

var staffSchema = new mongoose.Schema({
//   organization: {
//     type: Schema.Types.ObjectId,
//   },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  date_joined:  { 
    type: Date, 
  },
  position: {
    type: String,
  },
  title: {
    type: String,
  },
  summary: {
    type: String,
  },
  alignment_score: {
      type: Number,
  },
  salary: {
    type: Number,
  },
  image: {
      type: String,
  },
  tel: {
    type: String,
  },
  email: {
    type: String,
  },
  experiences: {
    type: String,
  },
  date:  { 
    type: Date, 
    default: Date.now
  }
});


staffSchema.index(
  {
    name: 'text'
  },
  {
    weights: {
      name: 5
  }
});




module.exports = mongoose.model('Staff', staffSchema);
