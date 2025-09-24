
'use strict';

var _dotenv = require('dotenv');

var _dotenv2 = _interopRequireDefault(_dotenv);

var _nodemailer = require('nodemailer');

var _nodemailer2 = _interopRequireDefault(_nodemailer);

var _nodemailerExpressHandlebars = require('nodemailer-express-handlebars');

var _nodemailerExpressHandlebars2 = _interopRequireDefault(_nodemailerExpressHandlebars);

var _config = require('../config');

var _config2 = _interopRequireDefault(_config);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

_dotenv2.default.config();

var transporter = _nodemailer2.default.createTransport({
    host: 'smtp.mailgun.org',
    port: 465,
    secure: true,
    auth: {
        user: process.env.mailgunUser,
        pass: process.env.mailgunPass
    }
});

transporter.use('compile', (0, _nodemailerExpressHandlebars2.default)({
    viewPath: 'src/views/email',
    extName: '.hbs'
}));

function sendEmail(obj) {
    transporter.sendMail(obj, function (err, res) {
        if (err) {
            throw err;
            return;
        }
        return;
    });
}

module.exports = { sendEmail: sendEmail };
//# sourceMappingURL=email.js.map