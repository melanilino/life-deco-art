export function marketingRequestError(data={},headerId=''){
 data=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
 const pattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
 const requestId=[data.requestId,headerId].find(value=>typeof value==='string'&&pattern.test(value));
 const message=typeof data.error==='string'&&data.error?data.error:'No se pudo completar la operación.';
 const error=new Error(message+(requestId?` Referencia: ${requestId}.`:''));
 if(requestId)error.requestId=requestId;
 return error;
}
