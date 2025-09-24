"use strict";

var _dotenv = require("dotenv");

var _dotenv2 = _interopRequireDefault(_dotenv);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var ass_dataSchema = new mongoose.Schema({
    icon: {
        type: String
    },
    name: {
        type: String,
        required: true
    },
    summary: {
        type: String
    },
    date_acquired: {
        type: Date
    },
    cost: {
        type: Object
    },
    gross: {
        type: Object
    },

    depreciation: {
        type: Number
    },
    business_purpose: {
        type: String
    },
    type: {
        type: String,
        default: "Others"
    },
    technical_details: {
        type: String
    },
    projected_cost: {
        type: Object,
        default: null
    },
    industrial_link: {
        type: String
    },
    diagram: {
        type: String
    },
    location_of_deployment: {
        type: String
    },
    business_owners: {
        type: Array
    },

    custom_data: {
        type: Array
    },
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
        type: String, default: 'naira'
    },
    asset_id: {
        type: Schema.Types.ObjectId,
        ref: 'campaign_id',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Asset_Data', ass_dataSchema);
//# sourceMappingURL=asset_data.js.map