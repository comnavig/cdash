'use strict';

var _dotenv = require('dotenv');

var _dotenv2 = _interopRequireDefault(_dotenv);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();
var mongoose = require('mongoose');

var socialSetSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['twitter', 'facebook', 'linkedin']
  },
  data: {
    type: Object
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SocialSetup', socialSetSchema);
//# sourceMappingURL=social_setup.js.map