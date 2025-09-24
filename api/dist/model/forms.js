'use strict';

var _dotenv = require('dotenv');

var _dotenv2 = _interopRequireDefault(_dotenv);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();
var mongoose = require('mongoose');

var formSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  value_type: {
    type: String,
    enum: ['textinput', 'number', 'amount', 'dropdown', 'file', 'userlist', 'date'],
    default: 'textinput',
    required: true
  },
  required: {
    type: Boolean
  },
  currency: {
    type: String,
    enum: ['naira', 'dollar']
  },
  percentage: {
    type: Boolean
  },
  chart: {
    type: Boolean
  },
  values: {
    type: Array
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Forms', formSchema);
//# sourceMappingURL=forms.js.map