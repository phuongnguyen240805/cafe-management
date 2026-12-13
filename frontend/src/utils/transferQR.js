// VietQR / NAPAS transfer-to-account payload (EMV TLV + CRC16/CCITT-FALSE).
// Bank reference: https://api.vietqr.io/v2/banks (Techcombank BIN 970407).
export const BANK_ACCOUNT = Object.freeze({bankBin:'970407',bankName:'Techcombank',account:'90398838675',holder:'LEAXIE COFE'});
const field = (id,value) => {
  const text=String(value);
  if(text.length>99 || /[^\x20-\x7E]/.test(text))throw new Error('Invalid QR field');
  return id+String(text.length).padStart(2,'0')+text;
};
export function crc16(text) {
  let crc=0xffff;
  for(const char of text){crc^=char.charCodeAt(0)<<8;for(let i=0;i<8;i++)crc=(crc&0x8000)?((crc<<1)^0x1021)&0xffff:(crc<<1)&0xffff;}
  return crc.toString(16).toUpperCase().padStart(4,'0');
}
export function createTransferQR(amount,reference) {
  if(!Number.isSafeInteger(amount)||amount<=0||amount>500000000)throw new Error('Invalid transfer amount');
  if(!/^[A-Z0-9 ]{1,25}$/.test(reference))throw new Error('Invalid transfer reference');
  const beneficiary=field('00',BANK_ACCOUNT.bankBin)+field('01',BANK_ACCOUNT.account);
  const merchant=field('00','A000000727')+field('01',beneficiary)+field('02','QRIBFTTA');
  const payload=field('00','01')+field('01','12')+field('38',merchant)+field('53','704')+field('54',amount)+field('58','VN')+field('59',BANK_ACCOUNT.holder)+field('62',field('08',reference))+'6304';
  return payload+crc16(payload);
}
