import {db,requireUser,stripe,send,method,handler} from "../_lib/server.js";
export default handler(async(req,res)=>{method(req,"POST");const user=await requireUser(req),s=stripe(),ref=db().collection("users").doc(user.uid);let snap=await ref.get(),customerId=snap.data()?.stripeCustomerId;
if(!customerId){const c=await s.customers.create({email:user.email,metadata:{firebaseUid:user.uid}});customerId=c.id;await ref.set({email:user.email,stripeCustomerId:customerId},{merge:true});}
const session=await s.checkout.sessions.create({mode:"subscription",customer:customerId,line_items:[{price:process.env.STRIPE_PRICE_ID,quantity:1}],success_url:`${process.env.APP_URL}/dashboard.html?checkout=success`,cancel_url:`${process.env.APP_URL}/index.html?checkout=cancelled`,client_reference_id:user.uid,metadata:{firebaseUid:user.uid},subscription_data:{metadata:{firebaseUid:user.uid}}});
send(res,200,{url:session.url});});
