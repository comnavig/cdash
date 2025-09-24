import config from '../config/secret';
import expressJwt from "express-jwt";
import jwt from "jsonwebtoken";

  let getID = (authentication) => {
    var auth = authentication;
    var token = auth.split(' ');
    try {
        var decoded = jwt.verify(token[1], process.env.SECRET);
        //console.log(JSON.stringify(decoded))
         console.log("expires: in "+new Date(decoded.exp * 1000));
        //console.log(expiryTime(decoded.exp, decoded.iat))
        return decoded.id;
    } catch(err) {
      res.status(403).json({status: false, msg: err.message})
      return;
    }
  }

  let expiryTime = (time, iat) => {
    var timestamp = iat || Math.floor(Date.now() / 1000);

     if (typeof time === 'string') {
       var milliseconds = ms(time);
       if (typeof milliseconds === 'undefined') {
        return;
       }
       return Math.floor(timestamp + milliseconds / 1000);
     } else if (typeof time === 'number' ) {
       return timestamp + time;
     } else {
       return;
     }
    }


  function makeid() {
    var text = "";
    var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  
    for (var i = 0; i < 20; i++)
      text += possible.charAt(Math.floor(Math.random() * possible.length));
  
    return text;
  }


  function validateEmail(email) {
      var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      return re.test(String(email).toLowerCase());
  }
  
  function guid() {
      var d = new Date();
      var n = d.getMilliseconds();
      function s4() {
        return Math.floor((1 + Math.random()) * 0x10000)
          .toString(16)
          .substring(1);
      }
      return s4() + n + s4() + s4()
  }
  

module.exports = {
  getID, makeid, validateEmail, guid,
  expiryTime
}
