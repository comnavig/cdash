import mongoose from "mongoose";
import { Router } from "express";
import Social from "../model/social";
import SocialSetup from "../model/social_setup.js";
const fetch = require('node-fetch');
import Logs from "../model/log";

const LoginWithTwitter = require('login-with-twitter')

var Twit = require('twit')


import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";
const request = require("request");



// var scope = ['r_basicprofile', 'r_fullprofile', 'r_emailaddress', 'r_network', 'r_contactinfo', 'rw_nus', 'rw_groups', 'w_messages'];
var scope = ['r_basicprofile', 'r_liteprofile', 'w_member_social', 'r_emailaddress'];

export default ({ config, db }) => {
let api = Router();



api.get('/', userAuthentication, (req, res) => {
  let count = Number(req.query.count ? req.query.count : 10);
  let skip = Number(req.query.skip ? req.query.skip : 0);
  
  var query = Social.find({}).sort('-date').limit(count)
  .skip(count * skip);

  query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({status: true, data: logs});

  });
});


api.get('/social-setup', userAuthentication, (req, res) => {
 
  var query = SocialSetup.find({}).sort('-date');

  query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({status: true, data: logs});

  });
});




api.post('/social-setup', adminAuthorization, (req, res) => {

  let log = new Logs();
  log.name = req.user_info.name;
  log.user = req.user_info._id;
  log.module = "social [setup]";
  log.action = "edit";
  
  log.save();

  SocialSetup.findOne({type: req.body.type}, (err, social) => {
    if (social) {
      social.type = req.body.type;
      social.data = req.body.data;

      social.save((err, s) => {
        if (err) {
          console.log(err)
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        res.status(200).send({status: true, msg: "Success"});
  
      });
      
    } else {
      let newAssets = new SocialSetup();
      
      newAssets.type = req.body.type;
      newAssets.data = req.body.data;

      newAssets.save((err, s) => {
        if (err) {
          console.log(err)
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        res.status(200).send({status: true, msg: "Success"});
  
      });
      
      
    }
  })
})



var _tokenSecret;
var url_back;
var social_data;

api.get('/twitter', (req, res) => {
  url_back = req.query.url;
  var err_msg = "";
 
  SocialSetup.findOne({type: 'twitter'}, (err, social) => {
    if (!social) {
      err_msg = "Kindly setup twitter config first";
      res.redirect(url_back+'?error='+err_msg)
     
      res.status(404).send({status: false, msg: err_msg});
      return;
    }

    social_data = social;

    var tw = new LoginWithTwitter({
      consumerKey: social.data.consumerKey,
      consumerSecret: social.data.consumerSecret,
      callbackUrl: social.data.callbackUrl
    })

    
     
    tw.login((err, tokenSecret, url) => {
      if (err) {
        res.redirect(url_back+'?error')
        
        console.log("error is", err);
      }
      _tokenSecret = tokenSecret

      res.redirect(url)
    })
  });
})




api.get('/twitter/callback', (req, res) => {

  var tw = new LoginWithTwitter({
    consumerKey: social_data.data.consumerKey,
    consumerSecret: social_data.data.consumerSecret,
    callbackUrl: social_data.data.callbackUrl
  })


  tw.callback({
    oauth_token: req.query.oauth_token,
    oauth_verifier: req.query.oauth_verifier
  }, _tokenSecret, (err, user) => {
    if (err) {
      res.redirect(url_back+'?error')
      console.log("error is", err);
    }


    var T = new Twit({
      consumer_key: social_data.data.consumerKey,
      consumer_secret: social_data.data.consumerSecret,
      // access_token: '824538938861899776-jYRv6RivS7P1K6VzosbRgdbbWesYMvu',
      // access_token_secret: 'ku2wbVnzoNtuPDioRZ9t6WIS9kvSyw4fTlE6SVB7qK16d',
      app_only_auth: true,
      // app_only_auth: true,
      timeout_ms:           60*1000,  // optional HTTP request timeout to apply to all requests.
      strictSSL:            true,     // optional - requires SSL certificates to be valid.
    })

    T.get('users/show', { screen_name: user.userName })
    .catch(function (err) {
      console.log('caught error', err.stack)
    })
    .then(function (result) {
      // console.log(result.data);

    
      let s = new Social();
      
      s.type = 'twitter';
      s.data = result.data;
      s.otherData = user;

      s.save((err, s) => {
        if (err) {
          console.log(err)
          res.redirect(url_back+"?error=Server Error")
          return;
        }
        res.redirect(url_back+'?success')
 
      });


    })

  });
});


api.post('/social', adminAuthorization, (req, res) => {

  let log = new Logs();
  log.name = req.user_info.name;
  log.user = req.user_info._id;
  log.module = "social";
  log.action = "add";
  
  log.save();

  var social = new Social();
  social.type = req.body.type;
  social.data = req.body.data;

  social.save((err, s) => {
    if (err) {
      console.log(err)
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
    }

    res.status(200).send({status: true, msg: "Success"});

  });
    
})



api.post('/instagram', adminAuthorization, (req, res) => {
  var username = req.body.username;

  fetch('https://www.instagram.com/'+username, {
    method: 'GET',
    })
    .then((response) => response.text())
    .then((responseJson) => {
      let jsonObject = responseJson.match(/<script type="text\/javascript">window\._sharedData = (.*)<\/script>/)[1].slice(0, -1)
      let data = JSON.parse(jsonObject);
      let s = new Social();
      
      s.type = 'instagram';
      s.data = data.entry_data.ProfilePage[0].graphql.user;
      s.otherData = req.body.username;

      s.save((err, s) => {
        if (err) {
          console.log(err)
          res.status(505).json({status: false, msg: "Error occured"});
           return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "social";
        log.action = "add";
        
        log.save();

        res.json({status: true, msg: "Success"});
      
      });

    })
    .catch((error) => {
    console.log(error)
    res.status(404).json({status: false, msg: "Instagram account doesn't exist"});
    return;
  })
    
})



var url_back_linkedIn = "";


api.get('/linkedin', (req, res) => {
  url_back_linkedIn = req.query.url;
  var err_msg = "";
 
  SocialSetup.findOne({type: 'linkedin'}, (err, social) => {
  if (!social) {

    err_msg = "Kindly setup linkedin config first";
    res.redirect(url_back_linkedIn+'?error='+err_msg)
        
    res.status(404).send({status: false, msg: err_msg });
    return;
  }

  
  var Linkedin = require('node-linkedin')(social.data.clientId, social.data.clientSec, social.data.callbackUrl);
  Linkedin.auth.authorize(res, scope);
  // Linkedin.auth.authorize(res, scope, (err, data) => {
    
  // });
  });
    

})


api.get('/linkedin/callback', (req, res) => {

  SocialSetup.findOne({type: 'linkedin'}, (err, social) => {
    if (!social) {
      var err_msg = "Kindly setup linkedin config first";
      res.redirect(url_back_linkedIn+'?error='+err_msg)
      res.status(404).send({status: false, msg: err_msg });
      return;
    }

  var Linkedin = require('node-linkedin')(social.data.clientId, social.data.clientSec, social.data.callbackUrl);
  

  Linkedin.auth.getAccessToken(res, req.query.code, req.query.state, function(err, results) {
    if ( err ) {
      res.redirect(url_back_linkedIn+'?error='+err)
      console.error("AccessError", err);
      return;
  }
  
    
    var linkedin = Linkedin.init(results.access_token, {
        timeout: 10000 /* 10 seconds */
    });

    linkedin.people.me(function(err, data) {
      if (err) {
        res.redirect(url_back_linkedIn+'?error='+err)
        console.error("Profile Error", err);
        return;
      }
     
      var new_data = {}
      new_data['firstName'] = data.firstName.localized.en_US,
      new_data['lastName'] = data.lastName.localized.en_US
      
      let s = new Social();
      
      s.type = 'linkedin';
      s.data = new_data;
      s.otherData = req.query.code;

      s.save((err, s) => {
        if (err) {
          console.log(err)
          res.redirect(url_back_linkedIn+"?error=Server Error")
          return;
        }
        res.redirect(url_back_linkedIn+'?success')
 
      });
      });
  });
  });
})



api.get('/:id', userAuthentication, async (req, res) => {
  let soci = await SocialSetup.findOne({type: 'twitter'});
  Social.findById((req.params.id), (err, s) => {

    if (!s) {
      res.status(404).send({status: false, msg: "Social not found"});
      return;
    }
  //UPDATE
  if (s.type == "twitter") {
    
    var T = new Twit({
      consumer_key: soci.data.consumerKey,
      consumer_secret: soci.data.consumerSecret,
      app_only_auth: true,
      // app_only_auth: true,
      timeout_ms:           60*1000,  // optional HTTP request timeout to apply to all requests.
      strictSSL:            true,     // optional - requires SSL certificates to be valid.
    })


    T.get('users/show', { screen_name: s.otherData.userName })
    .catch(function (err) {
      console.log('caught error', err.stack)
    })
    .then(function (result) {

      s.data = result.data;
      
      s.save((err, s) => {
        if (err) {
          console.log(err)
          return;
        }
        res.send({status: true, data: s});

      });


    })
    } else {
      res.send({status: true, data: s});
    }
  })


   
});


  api.delete('/:id', adminAuthorization, (req, res) => {
    Social.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Role not found"});
        return;
      }
      Social.remove({
        "_id": f.id
      },(err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }

          let log = new Logs();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "social";
          log.action = "delete";
          
          log.save((err) => {
            if (err) {
                res.status(500).json({status: false, msg: "A server error occured"});
                return;
            }
          })



          res.json({ status: true, message: "Social account successfully deleted" });
         });
    });
  });




  return api;
}
