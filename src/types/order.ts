// 国际电话区号枚举
export enum CountryCode {
  CHINA = '86',
  HONG_KONG = '852',
  MACAO = '853',
  TAIWAN = '886'
}

// 地区信息接口
export interface Region {
  id: string;
  name: string;
  children?: Region[];
}

// 地址信息接口
export interface Address {
  name: string; // 姓名
  countryCode: CountryCode; // 国际电话区号
  phone: string; // 电话/座机
  province: string; // 省份
  city: string; // 城市
  district: string; // 区县
  detailAddress: string; // 详细地址
  companyName?: string; // 公司名称（选填）
}

// 上门方式枚举
export enum PickupMethod {
  COURIER_PICKUP = 'courier_pickup', // 快递员上门
  SELF_SEND = 'self_send' // 自寄
}

// 上门时间段接口
export interface TimeSlot {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

// 物品信息接口
export interface ItemInfo {
  name: string; // 物品名称
  quantity: number; // 数量
  weight: number; // 重量（kg）
  volume: number; // 体积（cm³）
}

// 时效产品接口
export interface ServiceProduct {
  id: string;
  name: string;
  description: string;
  estimatedDays: number; // 预计天数
  price: number; // 基础价格
}

// 增值服务接口
export interface ValueAddedService {
  id: string;
  name: string;
  description: string;
  price: number;
  required: boolean; // 是否必选
}

// 表单验证错误类型
export interface FormErrors {
  [key: string]: string | undefined;
}

// 价格计算结果接口
export interface PriceEstimate {
  basePrice: number; // 基础价格
  servicePrice: number; // 增值服务价格
  totalPrice: number; // 总价格
}

// 下单表单状态接口
export interface OrderFormState {
  // 寄件地址
  senderAddress: Address;
  
  // 收件地址
  receiverAddress: Address;
  
  // 上门方式
  pickupMethod: PickupMethod | null;
  
  // 上门时间
  pickupTimeSlot: TimeSlot | null;
  
  // 物品信息
  itemInfo: ItemInfo;
  
  // 选择的时效产品
  selectedServiceProduct: ServiceProduct | null;
  
  // 选择的增值服务
  selectedValueAddedServices: ValueAddedService[];
  
  // 协议勾选状态
  agreementAccepted: boolean;
  
  // 价格估算
  priceEstimate: PriceEstimate | null;
  
  // 表单验证错误
  formErrors: FormErrors;
  
  // 加载状态
  loading: {
    regions: boolean;
    timeSlots: boolean;
    serviceProducts: boolean;
    valueAddedServices: boolean;
    priceCalculation: boolean;
    orderSubmission: boolean;
  };
}

// 下单请求接口
export interface OrderRequest {
  senderAddress: Address;
  receiverAddress: Address;
  pickupMethod: PickupMethod;
  pickupTimeSlot?: TimeSlot;
  itemInfo: ItemInfo;
  serviceProductId: string;
  valueAddedServiceIds: string[];
  agreementAccepted: boolean;
}

// 下单响应接口
export interface OrderResponse {
  success: boolean;
  orderId?: string;
  message: string;
  error?: string;
}