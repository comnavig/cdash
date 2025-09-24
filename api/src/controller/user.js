import mongoose from "mongoose";
import { Router } from "express";
import User from "../model/user";
import Organization from "../model/organization";
import Logs from "../model/log";

import bodyParser from "body-parser";
import passport from "passport";
import emoji from 'node-emoji';
import config from "../config";
import bcrypt from 'bcryptjs';
import request from 'request';
// import notification from "../services/notification";

import { generateAccessToken, respond, authenticate } from "../middleware/authmiddleware";
import { adminAuthorization, userAuthentication } from "../middleware/adminAuth";
import { getID } from "../helpers/auth";
import { sendEmail, loadTemplate } from "../services/email";
import { transfrormObj, makeid, removeSpace } from "../helpers";

export default ({ config, db }) => {
  let api = Router();
  // 'v1/user'


  // api.post('/register', async (req, res) => {

  //   // console.log(req.body);
  //   // return;
  //   let type = req.body.type ? req.body.type : 'user';
  //   let role = req.body.role ? req.body.role : null;
  //   let email = req.body.email;

  //   User.findOne({username: email}, (err, user) => {
  //     if(err) {
  //       res.status().send({status: false, msg: err});
  //       return;
  //     }

  //       if (user) {
  //         res.send({status: false, msg: 'User already created. Kindly login instead'});
  //         return;
  //       }

  //       User.register(new User({ username: req.body.email, email: email, name: req.body.name, role: role, type: type }), req.body.password, (err, created_user) => {
  //         if (err) {
  //           console.log(err)
  //           if(err.code == 11000) {
  //             res.send({status: false, msg: 'User already created. Kindly login instead'});
  //           } else {
  //             res.send({status: false, msg: err.message});
  //           }
  //           return;
  //         }

  //         if (type == "superadmin") {
  //           Organization.findOne({}, (err, org) => {
  //               if (org) {
  //                 org.superAdmin = true;
  //                 org.save((err) => {
  //                 if (err) {
  //                   res.status(403).json({status: false, msg: 'Invalid data!'});
  //                 } 
  //               });
  //             }
  //           });
  //         }

  //         let token = created_user.generateJwt();
  //         res.json({status: true, data: { user_token: token }})
  //       });
  //     });
  // });

  api.post('/register', async (req, res) => {
    try {
      let type = req.body.type ? req.body.type : 'user';
      let role = req.body.role ? req.body.role : null;
      let email = req.body.email;

      // Check if the user already exists
      const existingUser = await User.findOne({ username: email });
      if (existingUser) {
        return res.status(400).json({ status: false, msg: 'User already exists. Kindly login instead' });
      }

      // Create a new user
      const newUser = new User({
        username: req.body.email,
        email: email,
        name: req.body.name,
        role: role,
        type: type
      });

      const createdUser = await User.register(newUser, req.body.password);

      if (type === "superadmin") {
        const org = await Organization.findOne({});
        if (org) {
          org.superAdmin = true;
          await org.save();
        }
      }

      const token = createdUser.generateJwt();
      res.json({ status: true, data: { user_token: token } });
    } catch (error) {
      console.error('Error registering user:', error);
      if (error.code === 11000) {
        res.status(400).json({ status: false, msg: 'User already exists. Kindly login instead' });
      } else {
        res.status(500).json({ status: false, msg: 'Internal server error' });
      }
    }
  });




  api.post('/login', async (req, res) => {
    // console.log(req.body)
    // User.findOne({email: req.body.email}, (err, user) => {
    //   if (err) {
    //     res.status(500).json({status: false, msg: "A server error occured"});
    //     return;
    //   }

    //   if (!user) {
    //     res.json({status: false, msg: "User doesn't exist"});
    //     return;
    //   }

    // })
    passport.authenticate('local', async function (err, user, info) {
      var token;

      // If Passport throws/catches an error
      if (err) {
        res.status(404).json({ status: false, msg: err });
        return;
      }

      let org = await Organization.findOne();

      // If a user is found
      if (user) {
        let token = user.generateJwt();
        var user = user.getUser(token);
        let id = user._id;
        let type = user.type;
        let role = user.role;
        res.status(200).json({
          status: true,
          data: {
            user_token: token,
            user_id: id,
            type: type,
            role: role,
            organization: org
          }
        })
      } else {
        // If user is not found
        res.status(200).json({ status: false, msg: 'Email or password is incorrect. Try to reset your password if you aren\'t sure' });
      }
    })(req, res)
  });




  // api.post('/verify', (req, res) => {
  //   User.findOne({ username: req.body.email }, (err, user) => {
  //     if (err) { 
  //       res.status(500).json({status: false, msg: "A server error occured"});
  //     } else {
  //       if (!user) {
  //         res.json({status: false, msg: "This user doesn't exist"});
  //       } else {   
  //         user.verified = true;
  //         user.save((err) => {
  //           if (err) {
  //             res.json({status: false, msg: "A server error occured"});
  //           } 
  //           sendEmail({
  //             from: "noreply@probot.ng",
  //             to: req.body.email,
  //             subject: "Account Verified",
  //             template: "user_verified",
  //             context: {
  //               fullname: req.body.name
  //             }
  //           });

  //           res.status(200).send({status: true, data: user, msg: 'Success. Your account is now verified'});
  //         });
  //       }


  //    }
  //   });
  // });





  api.get('/', userAuthentication, (req, res) => {
    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);

    var query = User.find({ type: { $ne: 'superadmin' } }).sort('-date').limit(count)
      .skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });

    });
  });



  api.get('/all', userAuthentication, (req, res) => {
    User.find({}, (err, users) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      // we have deleted the user
      res.status(200).send({ status: true, data: users });
    }).sort("-date");
  });


  api.get('/count', userAuthentication, (req, res) => {
    User.find({}, (err, users) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      // we have deleted the user
      res.status(200).send({ status: true, data: users.length });
    })
  });



  api.post('/forgot', (req, res) => {
    User.findOne({ username: req.body.email }, async (err, user) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.json({ status: false, msg: "This email doesn't exist" });
        return;
      }
      var id = user._id;
      var name = user.name;
      var link = process.env.domain + "change-password.php?u=" + id + "&ui=" + makeid() + "&email=" + req.body.email;

      await sendEmail({
        from: "noreply@Probot.ng",
        to: req.body.email,
        subject: "Change your password",
        template: "reset",
        context: {
          link: link
        }
      });
      res.status(200).send({ status: true, msg: `Hi, ${name}, Kindly check your mail` });
    });
  });


  api.put('/change_password', userAuthentication, (req, res) => {
    User.findById(req.body.user, (err, user) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, (err, user) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        // user.
        user.save((err) => {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          res.status(200).json({ status: true, msg: "Password successfully changed" });
          return;


        })
      });
    })
  });


  // api.put('/', authenticate, (req, res) => {
  //   Users.findById(req.user_info._id, (err, user) => {
  //     if (err) {
  //         if (err.name == "CastError") {
  //           res.status(403).json({status: false, msg: 'Invalid data!'});
  //         } else {
  //           res.status(403).json({status: false, msg: err});
  //         }
  //       return;
  //     }

  //     form.name = req.body.name;
  //     form.data = req.body.data;

  //     form.save((err, s) => {
  //       if (err) {
  //           res.status(500).json({status: false, msg: "A server error occured"});
  //           return;
  //       }

  //       let log = new Logs();
  //       log.name = req.user_info.name;
  //       log.user = req.user_info._id;
  //       log.module = "asset";
  //       log.action = "edit";

  //       log.save((err) => {
  //         if (err) {
  //             res.status(500).json({status: false, msg: "A server error occured"});
  //             return;
  //         }
  //       })
  //       res.status(200).send({status: true, msg: `Asset successfully edited`});

  //     })

  //   });
  // });



  api.put('/change_password/admin', adminAuthorization, (req, res) => {
    User.findById(req.body.user, (err, user) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, (err, user) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        // user.
        user.save((err) => {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          let log = new Logs();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "user password";
          log.action = "edit";
          log.for_id = user._id;
          log.for_name = user.name;

          log.save((err) => {
            if (err) {
              res.status(500).json({ status: false, msg: "A server error occured" });
              return;
            }
          })


          res.status(200).json({ status: true, msg: `Password successfully changed for ${user.name}` });
          return;


        })
      });
    })
  });


  api.put('/password', adminAuthorization, (req, res) => {
    User.findOne({ username: req.body.email }, (err, user) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, (err, user) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        // user.
        user.save((err) => {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          let log = new Logs();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "user password";
          log.action = "edit";
          log.for_id = user._id;
          log.for_name = user.name;

          log.save((err) => {
            if (err) {
              res.status(500).json({ status: false, msg: "A server error occured" });
              return;
            }
          })

          res.status(200).json({ status: true, msg: `Password successfully changed for ${user.name}` });
          return;
        })
      });
    })
  })


  api.put('/edit_profile', userAuthentication, (req, res) => {
    User.findById(req.body.user, (err, user) => {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      if (!user) {
        res.status(500).json({ status: false, msg: "User doesn't exist" });
        return;
      }
      user.setPassword(req.body.password, (err, userd) => {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        userd.name = req.body.name;
        userd.email = user.username;
        userd.username = user.username;

        userd.save((err) => {
          if (err) {
            console.log(err)
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
          res.status(200).json({ status: true, msg: `Password successfully changed for ${user.name}` });
          return;
        })
      });
    })
  })



  api.get('/:id', userAuthentication, (req, res) => {
    User.findById(req.params.id, (err, user) => {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }
      res.json({ status: true, data: user });
    });
  });



  api.get('/', userAuthentication, (req, res) => {
    User.findById({}, (err, user) => {
      if (err) {
        res.status(403).json({ status: false, msg: err });
        return;
      }
      res.json({ status: true, data: user });
    });
  });




  return api;
}
