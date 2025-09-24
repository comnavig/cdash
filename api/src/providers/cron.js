var schedule = require('node-schedule');
import Transaction from "../model/transaction";
import Campaign from "../model/campaign";
import FcmToken from "../model/token";
import User from "../model/user";
import Notification from "../model/notification";
import notification from "../services/notification";
import Assigns from "../model/assigns";
import request from 'request';
import config from "../config";

import { sendEmail, loadTemplate } from "../services/email";



var cronJob = schedule.scheduleJob('*/1 * * * *',  async () => {
  // console.log('Cron job runs every second!', process.env.paystack_token);

  Transaction.find({status: "pending", posted: true}, async (err, trans) => {
    // console.log(trans);
    return;
    if (err) {
      console.log(err);
      return;
    }
    var user = null;

    if (trans.length > 0) {
      trans.forEach(async (element) => {
        var bank = null;
        if (element.bank_info) {
          bank = element.bank_info.recipient_code;
        } else {
          user = await User.findById(element.user);
          bank = user.bank_info;
        }
        if (bank && element.amount > 0) {
          request.post({
            url: 'https://api.paystack.co/transfer',
            headers : {
              "Authorization" : "Bearer "+ process.env.paystack_token
            },
            json: { 
              source: "balance",
              reason: "Probot Payment",
              amount: element.amount, 
              recipient: element.bank_info.recipient_code
            }
          },async function(error, response, body){
            if (error) {
              console.log("cron err, server || network")
            } else if (response.body.status) {
                if (response.body.data.status) {
                  //good!!!!
                  element.status = "completed";
                  element.reference = response.body.data.reference;
                  element.transfer_code = response.body.data.transfer_code;
                  
                  element.save( async (err) => {
                    if (err) {
                      console.log(err);
                      return;
                    }
                    // console.log("good");
                    //transfer cash notification//
                    FcmToken.find({user: element.user}, (err, token) => {
                      if (err) {
                        res.status(500).json({status: false, msg: "A server error occured"});
                      } else {
                        if (token.length > 0) {
                          token.forEach(element => {
                            notification(element.token, "Probot Credit Alert", `Charge of ₦${element.amount} has been made to your back account.`, element.device);
                          });
                        }
                      }
                    });

                    var noti = new Notification();
                    noti.user_to = element.user;
                    noti.campaign_id = element.campaign_id;
                    noti.type = "payment";
      
                    noti.save();
                    await sendEmail({
                      from: "noreply@probot.ng",
                      to: user.username,
                      subject: "Credit Alert",
                      template: "credit",
                      context: {
                        fullname: "Adetiwa Olumide",
                        cost: element.amount
                       }
                  });
            

                  });
              }
            } else {
              console.log("error making payment", response.body.message)
            }
          });  
        }
      });
      
      
    }
  })
  // Campaign.find({}, async (err, campaigns) => {
  //   await campaigns.forEach(async (c) => {
    
  //     c.assigned = false
  //     c.assigned_to = 0
  //     c.save((err) => {
  //       if (err) {
  //         console.log(err); return;
  //       }
  //       console.log("updated")
  //     });
  //   });
  // });


  // Assigns.find({}, async (err, campaigns) => {
  //   await campaigns.forEach(async (c) => {
    
  //     c.remove((err) => {
  //       if (err) {
  //         console.log(err); return;
  //       }
  //       console.log("updated")
  //     });
  //   });
  // });

  // Notification.find({}, async (err, campaigns) => {
  //   await campaigns.forEach(async (c) => {
    
  //     c.remove((err) => {
  //       if (err) {
  //         console.log(err); return;
  //       }
  //       console.log("updated")
  //     });
  //   });
  // });

  Campaign.find({assigned: false}, async (err, campaigns) => {
    if (campaigns.length == 0) {
      // console.log("no campaign")
      return;
    }
    // return;
    var arr = []
      await campaigns.forEach(async (c) => {
        await c.influencers_details.forEach(async (eachInfle) => {
          if (arr.indexOf(eachInfle.name) == -1) {
            arr.push(eachInfle.name);
          }
        })
          var users =  await User.find({hasSocials: { "$in" : arr}}).select("_id")
          var allUsers = []
          await users.forEach(async (y) => {
              if (!allUsers.includes(y._id)) {
                allUsers.push(y._id)
              }
          })
          
          if (allUsers.length == 0) {
            // console.log("no user");
          } else {
              await allUsers.forEach(async (us) => {
                FcmToken.find({user: us._id}, (err, token) => {
                  if (err) {
                    res.status(500).json({status: false, msg: "A server error occured"});
                  } else {
                    if (token.length > 0) {
                      token.forEach(element => {
                        notification(element.token, "New Campaign", "A new campaign has been assigned to you", element.device);
                      });
                    }
                  }
                });
  
                var noti = new Notification();
                noti.user_to = us._id;
                noti.campaign_id = c._id;
                noti.type = "campaign";
  
                noti.save();

                Assigns.findOne({user: us._id,campaign_id: c._id }, async (err, assign) => {
                  var assignLength = await Assigns.find({user: us._id});
                  if (!assign && assignLength.length <= 10) {
                    var ass = new Assigns();
                    ass.user = us._id;
                    ass.campaign_id = c._id;
                    ass.type = "campaign";
      
                    ass.save();
                  }
                })
       
              })

              c.assigned = true;
              c.assigned_to = allUsers.length;
              c.save();
              

            }
            
          })
      //   })
      // })
      
    // } else {
    //   console.log("no campaign")
    // }

   
    
  })
});

export default cronJob;