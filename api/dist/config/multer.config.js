'use strict';

var multer = require('multer');

var storage = multer.diskStorage({
	destination: function destination(req, file, cb) {
		cb(null, __basedir + '/uploads/');
	},
	filename: function filename(req, file, cb) {
		cb(null, file.originalname);
	}
});

var upload = multer({ storage: storage });

module.exports = upload;
//# sourceMappingURL=multer.config.js.map