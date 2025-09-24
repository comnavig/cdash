'use strict';

var _dotenv = require('dotenv');

var _dotenv2 = _interopRequireDefault(_dotenv);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();
var mongoose = require('mongoose');

var orgSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  logo: {
    type: String
  },
  color: {
    type: String
  },
  address: {
    type: String
  },
  superAdmin: {
    type: Boolean,
    default: false
  },
  activated: {
    type: Boolean,
    default: true
  },
  currency: {
    type: String,
    enum: ['naira', 'dollar'],
    default: 'naira'
  },
  turnOvers: {
    type: Array
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Organization', orgSchema);
//# sourceMappingURL=organization.js.map