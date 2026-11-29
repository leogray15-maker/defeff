import Stripe from "stripe";
import {db} from "../_lib/server.js";
export const config={api:{bodyParser:false}};
async function rawBody(req){const chunks=[];for await(const c of req)chunks.push(c);return Buffer.concat(chunks);}
export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).end();
 try{
  const stripe=new Stripe(process.env.STRIPE_SECRET_KEY),body=await rawBody(req);
  const event=stripe.webhooks.constructEvent(body,req.headers["stripe-signature"],process.env.STRIPE_WEBHOOK_SECRET);
  const obj=event.data.object;let uid=obj.metadata?.firebaseUid||obj.client_reference_id;
  if(event.type.startsWith("customer.subscription.")||event.type==="invoice.paid"||event.type==="invoice.payment_failed"){
   let sub=obj;if(event.type.startsWith("invoice.")){const sid=obj.subscription;if(sid)sub=await stripe.subscriptions.retrieve(sid);}
   uid=uid||sub.metadata?.firebaseUid;
   if(uid){const status=sub.status|| (event.type==="invoice.payment_failed"?"past_due":"active");await db().collection("users").doc(uid).set({membershipStatus:status,stripeCustomerId:sub.customer,stripeSubscriptionId:sub.id,membershipUpdatedAt:new Date().toISOString()},{merge:true});}
  } else if(event.type==="checkout.session.completed" && uid){
   await db().collection("users").doc(uid).set({stripeCustomerId:obj.customer,checkoutCompletedAt:new Date().toISOString()},{merge:true});
  }
  await db().collection("webhookEvents").doc(event.id).set({type:event.type,receivedAt:new Date().toISOString()},{merge:true});
  res.status(200).json({received:true});
 }catch(e){res.status(400).json({error:e.message});}
}
