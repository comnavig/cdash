'use strict';

var _dotenv = require('dotenv');

var _dotenv2 = _interopRequireDefault(_dotenv);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();
var mongoose = require('mongoose');

var socialSchema = new mongoose.Schema({
  type: {
    type: String
  },
  data: {
    type: Object
  },
  otherData: {
    type: Object
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Social', socialSchema);
//# sourceMappingURL=social.js.map