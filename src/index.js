const LETTER={A:10,B:11,C:12,D:13,E:14,F:15,G:16,H:17,I:34,J:18,K:19,L:20,M:21,N:22,O:35,P:23,Q:24,R:25,S:26,T:27,U:28,V:29,W:32,X:30,Y:31,Z:33};
const COUNTY={A:'Taipei',B:'Taichung',C:'Keelung',D:'Tainan',E:'Kaohsiung',F:'New Taipei',G:'Yilan',H:'Taoyuan',I:'Chiayi City',J:'Hsinchu County',K:'Miaoli',L:'Taichung (old)',M:'Nantou',N:'Changhua',O:'Hsinchu City',P:'Yunlin',Q:'Chiayi County',R:'Tainan (old)',S:'Kaohsiung (old)',T:'Pingtung',U:'Hualien',V:'Taitung',W:'Kinmen',X:'Penghu',Y:'Yangmingshan (old)',Z:'Lienchiang'};
/** Validate a Taiwan national ID (one letter + 9 digits). */
export function checkTaiwanId(id){
  if(typeof id!=='string') return {valid:false,reason:'not a string'};
  const s=id.trim().toUpperCase();
  if(!/^[A-Z][12]\d{8}$/.test(s)) return {valid:false,reason:'format must be one letter, gender digit 1/2, then 8 digits'};
  const code=LETTER[s[0]];
  const digits=[Math.floor(code/10),code%10,...s.slice(1).split('').map(Number)];
  const weights=[1,9,8,7,6,5,4,3,2,1,1];
  const sum=digits.reduce((a,d,i)=>a+d*weights[i],0);
  if(sum%10!==0) return {valid:false,reason:'checksum mismatch'};
  return {valid:true,gender:s[1]==='1'?'male':'female',countyLetter:s[0],county:COUNTY[s[0]]||null};
}
export default checkTaiwanId;
