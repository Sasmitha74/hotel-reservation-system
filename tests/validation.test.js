const test = require('node:test');
const assert = require('node:assert/strict');
const v = require('../utils/validation');
const invalid = fn => assert.throws(fn,err=>err.status===400);
test('positive IDs only',()=>{ assert.equal(v.id('12'),12); for(const x of [0,-1,'1.5','2e3',null,[],2147483648]) invalid(()=>v.id(x)); });
test('date range and valid calendar dates',()=>{ assert.deepEqual(v.dateRange({check_in:'2028-02-29',check_out:'2028-03-01'}),{check_in:'2028-02-29',check_out:'2028-03-01'}); invalid(()=>v.date('2026-02-29','date')); invalid(()=>v.dateRange({check_in:'2026-12-01',check_out:'2026-12-01'})); });
test('room validation',()=>{ const room={room_number:'101',room_type:'Deluxe',price:15000,branch:'Colombo'}; assert.equal(v.room(room).status,'AVAILABLE'); for(const price of [-1,0,1.234,Infinity,true,'100000000']) invalid(()=>v.room({...room,price})); invalid(()=>v.room({...room,status:'BOOKED'})); });
test('customer validation',()=>{ const c={name:'Kamal',email:'KAMAL@example.com',phone:'0770000001'}; assert.equal(v.customer(c).email,'kamal@example.com'); invalid(()=>v.customer({...c,email:'bad'})); invalid(()=>v.customer({...c,phone:770000001})); });
test('reservation validation and immutable room',()=>{ const dates={check_in:'2026-12-01',check_out:'2026-12-05'}; assert.equal(v.reservation({room_id:1,customer_id:2,...dates}).room_id,1); invalid(()=>v.reservation({room_id:1,customer_id:2,status:'CANCELLED',...dates})); invalid(()=>v.reschedule({...dates,room_id:2})); });
