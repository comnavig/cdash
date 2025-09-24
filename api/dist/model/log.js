'use strict';

var _dotenv = require('dotenv');

var _dotenv2 = _interopRequireDefault(_dotenv);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var logSchema = new mongoose.Schema({
  user: {
    type: Schema.Types.ObjectId,
    required: true
  },
  name: {
    type: 'String',
    required: true
  },
  module: {
    type: 'String',
    required: true
  },
  action: {
    type: 'String',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Logs', logSchema);
//# sourceMappingURL=log.js.map