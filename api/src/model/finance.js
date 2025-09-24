import env from "dotenv";
env.config();
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var fin_scheme = new mongoose.Schema({
historical_data: {
    type: Array
},
recurrent_month: {
    type: Array
},
recurrent_year: {
    type: Array
},
currency: {
    type: 'String',
    default: 'naira'
},
asset_data_id: {
    type: Schema.Types.ObjectId,
    required: true,
},
asset_id: {
    type: Schema.Types.ObjectId,
    required: true,
},
date:  { 
    type: Date, 
    default: Date.now
}
});




module.exports = mongoose.model('Finance', fin_scheme);
