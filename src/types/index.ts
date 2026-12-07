export type Role='admin'|'customer';
export interface User {id:string;name:string;email:string;password?:string;role:Role;phone?:string;businessName?:string;gstin?:string}
export interface Batch {batchNo:string;mfgDate:string;expiryDate:string;quantity:number}
export interface Product {id:string;name:string;brand:string;composition:string;category:string;manufacturer:string;form:string;strength:string;packSize:string;mrp:number;price:number;description:string;prescriptionRequired:boolean;image:string;reorderLevel:number;batches:Batch[]}
export interface CartItem {product:Product;quantity:number}
export interface Order {id:string;customerId:string;customerName:string;customerEmail?:string;customerPhone?:string;businessName?:string;items:{productId:string;name:string;quantity:number;price:number}[];total:number;status:string;createdAt:string;deliveryAddress:string;paymentMethod?:'Cash on delivery'|'Bank transfer';type?:'order'|'quotation'}
