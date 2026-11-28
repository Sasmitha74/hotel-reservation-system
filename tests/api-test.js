// Run against your local running server and a disposable development database.
// Creates unique test records. Cancelled reservations remain as history by design.
const assert = require('node:assert/strict');
const base = process.env.API_BASE_URL || 'http://127.0.0.1:3000/api';
async function call(method,path,body,status) {
  const response = await fetch(base+path,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  const data = await response.json();
  if(status!==undefined) assert.equal(response.status,status,`${method} ${path}: ${JSON.stringify(data)}`);
  return {status:response.status,data};
}
(async()=>{
  const stamp = Date.now().toString(36);
  const room = {room_number:`T-${stamp}`,room_type:'Deluxe',price:15000,branch:'Test Branch',status:'AVAILABLE'};
  const customer = {name:'API Test',email:`${stamp}@example.com`,phone:'0770000001'};
  await call('GET','/health',undefined,200);
  await call('POST','/rooms',{...room,price:-1},400);
  const {data:r} = await call('POST','/rooms',room,201);
  const {data:c} = await call('POST','/customers',customer,201);
  await call('GET','/rooms',undefined,200);
  await call('GET',`/rooms/${r.room_id}`,undefined,200);
  await call('PUT',`/rooms/${r.room_id}`,{...room,price:16000},200);
  await call('GET','/customers',undefined,200);
  await call('GET',`/customers/${c.customer_id}`,undefined,200);
  await call('PUT',`/customers/${c.customer_id}`,{...customer,name:'Updated Test'},200);
  await call('POST','/customers',customer,409);
  const dates = {check_in:'2030-01-01',check_out:'2030-01-05'};
  const booking = {room_id:r.room_id,customer_id:c.customer_id,...dates};
  const availability = '/rooms/available?check_in=2030-01-01&check_out=2030-01-05';
  assert((await call('GET',availability,undefined,200)).data.some(x=>x.room_id===r.room_id));
  await call('POST','/reservations',{...booking,check_out:'2030-01-01'},400);
  // Two simultaneous POSTs: exactly one may succeed.
  const outcomes = await Promise.all([call('POST','/reservations',booking),call('POST','/reservations',booking)]);
  assert.deepEqual(outcomes.map(x=>x.status).sort(),[201,409]);
  const id = outcomes.find(x=>x.status===201).data.reservation_id;
  assert(!(await call('GET',availability,undefined,200)).data.some(x=>x.room_id===r.room_id));
  await call('GET','/reservations',undefined,200);
  await call('GET',`/reservations/${id}`,undefined,200);
  const adjacent = await call('POST','/reservations',{...booking,check_in:'2030-01-05',check_out:'2030-01-07'},201);
  await call('PUT',`/reservations/${id}`,{check_in:'2030-01-02',check_out:'2030-01-06'},409);
  await call('PUT',`/reservations/${id}`,{check_in:'2030-01-02',check_out:'2030-01-05'},200);
  await call('DELETE',`/rooms/${r.room_id}`,undefined,409);
  await call('DELETE',`/customers/${c.customer_id}`,undefined,409);
  await call('DELETE',`/reservations/${id}`,undefined,200);
  await call('DELETE',`/reservations/${adjacent.data.reservation_id}`,undefined,200);
  assert((await call('GET',availability,undefined,200)).data.some(x=>x.room_id===r.room_id));
  const spareRoom = (await call('POST','/rooms',{...room,room_number:`D-${stamp}`},201)).data;
  const spareCustomer = (await call('POST','/customers',{...customer,email:`delete-${stamp}@example.com`},201)).data;
  await call('DELETE',`/rooms/${spareRoom.room_id}`,undefined,200);
  await call('DELETE',`/customers/${spareCustomer.customer_id}`,undefined,200);
  await call('GET',`/rooms/${spareRoom.room_id}`,undefined,404);
  console.log('PASS: CRUD, validation, availability, rollback after conflict, adjacent dates, and simultaneous booking. Cancelled test history retained.');
})().catch(err=>{console.error(err);process.exitCode=1;});
