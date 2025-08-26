import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import toast from 'react-hot-toast';
import {
  OrderFormState,
  Address,
  CountryCode,
  PickupMethod,
  TimeSlot,
  ItemInfo,
  ServiceProduct,
  ValueAddedService,
  FormErrors,
  PriceEstimate,
  OrderRequest,
  OrderResponse,
  Region,
} from '@/types/order';

// 初始地址状态
const initialAddress: Address = {
  name: '',
  countryCode: CountryCode.CHINA,
  phone: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  companyName: '',
};

// 初始物品信息
const initialItemInfo: ItemInfo = {
  name: '',
  quantity: 1,
  weight: 0,
  volume: 0,
};

// 初始状态
const initialState: OrderFormState = {
  senderAddress: { ...initialAddress },
  receiverAddress: { ...initialAddress },
  pickupMethod: null,
  pickupTimeSlot: null,
  itemInfo: { ...initialItemInfo },
  selectedServiceProduct: null,
  selectedValueAddedServices: [],
  agreementAccepted: false,
  priceEstimate: null,
  formErrors: {},
  loading: {
    regions: false,
    timeSlots: false,
    serviceProducts: false,
    valueAddedServices: false,
    priceCalculation: false,
    orderSubmission: false,
  },
};

// 存储接口
interface OrderFormStore extends OrderFormState {
  // 基础数据
  regions: Region[];
  timeSlots: TimeSlot[];
  serviceProducts: ServiceProduct[];
  valueAddedServices: ValueAddedService[];

  // Actions
  // 更新寄件地址
  updateSenderAddress: (address: Partial<Address>) => void;
  
  // 更新收件地址
  updateReceiverAddress: (address: Partial<Address>) => void;
  
  // 设置上门方式
  setPickupMethod: (method: PickupMethod | null) => void;
  
  // 设置上门时间
  setPickupTimeSlot: (timeSlot: TimeSlot | null) => void;
  
  // 更新物品信息
  updateItemInfo: (itemInfo: Partial<ItemInfo>) => void;
  
  // 选择时效产品
  selectServiceProduct: (product: ServiceProduct | null) => void;
  
  // 切换增值服务
  toggleValueAddedService: (service: ValueAddedService) => void;
  
  // 设置协议勾选状态
  setAgreementAccepted: (accepted: boolean) => void;
  
  // 设置表单错误
  setFormErrors: (errors: FormErrors) => void;
  
  // 清除特定字段错误
  clearFieldError: (fieldName: string) => void;
  
  // 加载基础数据
  loadRegions: () => Promise<void>;
  loadTimeSlots: () => Promise<void>;
  loadServiceProducts: () => Promise<void>;
  loadValueAddedServices: () => Promise<void>;
  
  // 计算价格
  calculatePrice: () => Promise<void>;
  
  // 提交订单
  submitOrder: () => Promise<OrderResponse>;
  
  // 验证表单
  validateForm: () => boolean;
  
  // 重置表单
  resetForm: () => void;
  
  // 检查步骤是否完成
  isStepCompleted: (step: number) => boolean;
}

// 模拟 API 调用
const mockAPI = {
  // 获取地区数据
  getRegions: async (): Promise<Region[]> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return [
      {
        id: 'guangdong',
        name: '广东省',
        children: [
          {
            id: 'shenzhen',
            name: '深圳市',
            children: [
              { id: 'nanshan', name: '南山区' },
              { id: 'futian', name: '福田区' },
              { id: 'luohu', name: '罗湖区' },
            ],
          },
          {
            id: 'guangzhou',
            name: '广州市',
            children: [
              { id: 'tianhe', name: '天河区' },
              { id: 'yuexiu', name: '越秀区' },
            ],
          },
        ],
      },
      {
        id: 'beijing',
        name: '北京市',
        children: [
          {
            id: 'beijing-city',
            name: '北京市',
            children: [
              { id: 'chaoyang', name: '朝阳区' },
              { id: 'haidian', name: '海淀区' },
            ],
          },
        ],
      },
    ];
  },

  // 获取上门时间段
  getTimeSlots: async (): Promise<TimeSlot[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    return [
      {
        id: 'morning',
        label: '上午 (09:00-12:00)',
        startTime: `${tomorrowStr}T09:00:00`,
        endTime: `${tomorrowStr}T12:00:00`,
        available: true,
      },
      {
        id: 'afternoon',
        label: '下午 (14:00-18:00)',
        startTime: `${tomorrowStr}T14:00:00`,
        endTime: `${tomorrowStr}T18:00:00`,
        available: true,
      },
      {
        id: 'evening',
        label: '晚上 (18:00-21:00)',
        startTime: `${tomorrowStr}T18:00:00`,
        endTime: `${tomorrowStr}T21:00:00`,
        available: false,
      },
    ];
  },

  // 获取时效产品
  getServiceProducts: async (): Promise<ServiceProduct[]> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return [
      {
        id: 'standard',
        name: '标准快递',
        description: '3-5个工作日送达',
        estimatedDays: 4,
        price: 12,
      },
      {
        id: 'express',
        name: '特快专递',
        description: '1-2个工作日送达',
        estimatedDays: 2,
        price: 25,
      },
      {
        id: 'same-day',
        name: '当日达',
        description: '当日送达（限同城）',
        estimatedDays: 1,
        price: 45,
      },
    ];
  },

  // 获取增值服务
  getValueAddedServices: async (): Promise<ValueAddedService[]> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return [
      {
        id: 'insurance',
        name: '保价服务',
        description: '货物损失赔偿保障',
        price: 5,
        required: false,
      },
      {
        id: 'signature',
        name: '签收确认',
        description: '收件人签字确认',
        price: 3,
        required: false,
      },
      {
        id: 'sms',
        name: '短信通知',
        description: '物流状态短信提醒',
        price: 2,
        required: true,
      },
    ];
  },

  // 计算价格
  calculatePrice: async (
    serviceProduct: ServiceProduct,
    valueAddedServices: ValueAddedService[],
    itemInfo: ItemInfo
  ): Promise<PriceEstimate> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const basePrice = serviceProduct.price + (itemInfo.weight * 2);
    const servicePrice = valueAddedServices.reduce((sum, service) => sum + service.price, 0);
    const totalPrice = basePrice + servicePrice;
    
    return {
      basePrice,
      servicePrice,
      totalPrice,
    };
  },

  // 提交订单
  submitOrder: async (orderData: OrderRequest): Promise<OrderResponse> => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 模拟成功和失败
    const success = Math.random() > 0.2; // 80% 成功率
    
    if (success) {
      return {
        success: true,
        orderId: `ORD${Date.now()}`,
        message: '订单提交成功！',
      };
    } else {
      return {
        success: false,
        message: '订单提交失败，请重试',
        error: '系统繁忙，请稍后重试',
      };
    }
  },
};

// 创建存储
export const useOrderFormStore = create<OrderFormStore>()(
  devtools(
    (set, get) => ({
      ...initialState,
      regions: [],
      timeSlots: [],
      serviceProducts: [],
      valueAddedServices: [],

      updateSenderAddress: (address) => {
        set((state) => ({
          senderAddress: { ...state.senderAddress, ...address },
        }));
      },

      updateReceiverAddress: (address) => {
        set((state) => ({
          receiverAddress: { ...state.receiverAddress, ...address },
        }));
      },

      setPickupMethod: (method) => {
        set({ pickupMethod: method });
        // 如果切换为自寄，清除上门时间
        if (method === PickupMethod.SELF_SEND) {
          set({ pickupTimeSlot: null });
        }
      },

      setPickupTimeSlot: (timeSlot) => {
        set({ pickupTimeSlot: timeSlot });
      },

      updateItemInfo: (itemInfo) => {
        set((state) => ({
          itemInfo: { ...state.itemInfo, ...itemInfo },
        }));
        // 物品信息更新后重新计算价格
        const { selectedServiceProduct, selectedValueAddedServices } = get();
        if (selectedServiceProduct) {
          get().calculatePrice();
        }
      },

      selectServiceProduct: (product) => {
        set({ selectedServiceProduct: product });
        // 选择产品后计算价格
        if (product) {
          get().calculatePrice();
        }
      },

      toggleValueAddedService: (service) => {
        set((state) => {
          const isSelected = state.selectedValueAddedServices.some(s => s.id === service.id);
          const newServices = isSelected
            ? state.selectedValueAddedServices.filter(s => s.id !== service.id)
            : [...state.selectedValueAddedServices, service];
          
          return { selectedValueAddedServices: newServices };
        });
        
        // 重新计算价格
        const { selectedServiceProduct } = get();
        if (selectedServiceProduct) {
          get().calculatePrice();
        }
      },

      setAgreementAccepted: (accepted) => {
        set({ agreementAccepted: accepted });
      },

      setFormErrors: (errors) => {
        set({ formErrors: errors });
      },

      clearFieldError: (fieldName) => {
        set((state) => {
          const newErrors = { ...state.formErrors };
          delete newErrors[fieldName];
          return { formErrors: newErrors };
        });
      },

      loadRegions: async () => {
        set((state) => ({
          loading: { ...state.loading, regions: true },
        }));
        
        try {
          const regions = await mockAPI.getRegions();
          set({ regions });
        } catch (error) {
          toast.error('加载地区数据失败');
        } finally {
          set((state) => ({
            loading: { ...state.loading, regions: false },
          }));
        }
      },

      loadTimeSlots: async () => {
        set((state) => ({
          loading: { ...state.loading, timeSlots: true },
        }));
        
        try {
          const timeSlots = await mockAPI.getTimeSlots();
          set({ timeSlots });
        } catch (error) {
          toast.error('加载时间段数据失败');
        } finally {
          set((state) => ({
            loading: { ...state.loading, timeSlots: false },
          }));
        }
      },

      loadServiceProducts: async () => {
        set((state) => ({
          loading: { ...state.loading, serviceProducts: true },
        }));
        
        try {
          const serviceProducts = await mockAPI.getServiceProducts();
          set({ serviceProducts });
        } catch (error) {
          toast.error('加载时效产品失败');
        } finally {
          set((state) => ({
            loading: { ...state.loading, serviceProducts: false },
          }));
        }
      },

      loadValueAddedServices: async () => {
        set((state) => ({
          loading: { ...state.loading, valueAddedServices: true },
        }));
        
        try {
          const valueAddedServices = await mockAPI.getValueAddedServices();
          set({ valueAddedServices });
        } catch (error) {
          toast.error('加载增值服务失败');
        } finally {
          set((state) => ({
            loading: { ...state.loading, valueAddedServices: false },
          }));
        }
      },

      calculatePrice: async () => {
        const { selectedServiceProduct, selectedValueAddedServices, itemInfo } = get();
        
        if (!selectedServiceProduct) return;
        
        set((state) => ({
          loading: { ...state.loading, priceCalculation: true },
        }));
        
        try {
          const priceEstimate = await mockAPI.calculatePrice(
            selectedServiceProduct,
            selectedValueAddedServices,
            itemInfo
          );
          set({ priceEstimate });
        } catch (error) {
          toast.error('价格计算失败');
        } finally {
          set((state) => ({
            loading: { ...state.loading, priceCalculation: false },
          }));
        }
      },

      validateForm: () => {
        const state = get();
        const errors: FormErrors = {};

        // 验证寄件地址
        if (!state.senderAddress.name.trim()) {
          errors['senderAddress.name'] = '请输入寄件人姓名';
        }
        if (!state.senderAddress.phone.trim()) {
          errors['senderAddress.phone'] = '请输入寄件人电话';
        } else if (!/^1[3-9]\d{9}$/.test(state.senderAddress.phone)) {
          errors['senderAddress.phone'] = '请输入正确的手机号码';
        }
        if (!state.senderAddress.province) {
          errors['senderAddress.province'] = '请选择省份';
        }
        if (!state.senderAddress.city) {
          errors['senderAddress.city'] = '请选择城市';
        }
        if (!state.senderAddress.district) {
          errors['senderAddress.district'] = '请选择区县';
        }
        if (!state.senderAddress.detailAddress.trim()) {
          errors['senderAddress.detailAddress'] = '请输入详细地址';
        }

        // 验证收件地址
        if (!state.receiverAddress.name.trim()) {
          errors['receiverAddress.name'] = '请输入收件人姓名';
        }
        if (!state.receiverAddress.phone.trim()) {
          errors['receiverAddress.phone'] = '请输入收件人电话';
        } else if (!/^1[3-9]\d{9}$/.test(state.receiverAddress.phone)) {
          errors['receiverAddress.phone'] = '请输入正确的手机号码';
        }
        if (!state.receiverAddress.province) {
          errors['receiverAddress.province'] = '请选择省份';
        }
        if (!state.receiverAddress.city) {
          errors['receiverAddress.city'] = '请选择城市';
        }
        if (!state.receiverAddress.district) {
          errors['receiverAddress.district'] = '请选择区县';
        }
        if (!state.receiverAddress.detailAddress.trim()) {
          errors['receiverAddress.detailAddress'] = '请输入详细地址';
        }

        // 验证上门方式
        if (!state.pickupMethod) {
          toast.error('请选择上门方式');
        }

        // 验证上门时间（如果选择了快递员上门）
        if (state.pickupMethod === PickupMethod.COURIER_PICKUP && !state.pickupTimeSlot) {
          toast.error('请选择上门时间');
        }

        // 验证物品信息
        if (!state.itemInfo.name.trim()) {
          toast.error('请输入物品名称');
        }
        if (state.itemInfo.quantity <= 0) {
          toast.error('物品数量必须大于0');
        }
        if (state.itemInfo.weight <= 0) {
          toast.error('物品重量必须大于0');
        }
        if (state.itemInfo.volume <= 0) {
          toast.error('物品体积必须大于0');
        }

        // 验证时效产品
        if (!state.selectedServiceProduct) {
          toast.error('请选择时效产品');
        }

        // 验证协议
        if (!state.agreementAccepted) {
          toast.error('请阅读并同意服务协议');
        }

        set({ formErrors: errors });
        
        // 如果有表单错误或其他错误，返回 false
        const hasFormErrors = Object.keys(errors).length > 0;
        const hasOtherErrors = !state.pickupMethod ||
          (state.pickupMethod === PickupMethod.COURIER_PICKUP && !state.pickupTimeSlot) ||
          !state.itemInfo.name.trim() ||
          state.itemInfo.quantity <= 0 ||
          state.itemInfo.weight <= 0 ||
          state.itemInfo.volume <= 0 ||
          !state.selectedServiceProduct ||
          !state.agreementAccepted;

        return !hasFormErrors && !hasOtherErrors;
      },

      submitOrder: async () => {
        const state = get();
        
        // 验证表单
        if (!get().validateForm()) {
          return { success: false, message: '请完善表单信息' };
        }

        set((state) => ({
          loading: { ...state.loading, orderSubmission: true },
        }));

        try {
          const orderData: OrderRequest = {
            senderAddress: state.senderAddress,
            receiverAddress: state.receiverAddress,
            pickupMethod: state.pickupMethod!,
            pickupTimeSlot: state.pickupTimeSlot || undefined,
            itemInfo: state.itemInfo,
            serviceProductId: state.selectedServiceProduct!.id,
            valueAddedServiceIds: state.selectedValueAddedServices.map(s => s.id),
            agreementAccepted: state.agreementAccepted,
          };

          const response = await mockAPI.submitOrder(orderData);
          
          if (response.success) {
            toast.success(response.message);
            // 提交成功后重置表单
            get().resetForm();
          } else {
            toast.error(response.message);
          }

          return response;
        } catch (error) {
          const errorMessage = '订单提交失败，请重试';
          toast.error(errorMessage);
          return { success: false, message: errorMessage };
        } finally {
          set((state) => ({
            loading: { ...state.loading, orderSubmission: false },
          }));
        }
      },

      resetForm: () => {
        set(initialState);
      },

      isStepCompleted: (step) => {
        const state = get();
        
        switch (step) {
          case 1: // 寄件地址
            return !!(
              state.senderAddress.name &&
              state.senderAddress.phone &&
              state.senderAddress.province &&
              state.senderAddress.city &&
              state.senderAddress.district &&
              state.senderAddress.detailAddress
            );
          case 2: // 收件地址
            return !!(
              state.receiverAddress.name &&
              state.receiverAddress.phone &&
              state.receiverAddress.province &&
              state.receiverAddress.city &&
              state.receiverAddress.district &&
              state.receiverAddress.detailAddress
            );
          case 3: // 上门方式
            return !!state.pickupMethod;
          case 4: // 上门时间（仅当选择快递员上门时需要）
            return state.pickupMethod === PickupMethod.SELF_SEND || !!state.pickupTimeSlot;
          case 5: // 物品信息
            return !!(
              state.itemInfo.name &&
              state.itemInfo.quantity > 0 &&
              state.itemInfo.weight > 0 &&
              state.itemInfo.volume > 0
            );
          case 6: // 时效产品
            return !!state.selectedServiceProduct;
          case 7: // 增值服务
            return true; // 增值服务是可选的
          case 8: // 协议勾选
            return state.agreementAccepted;
          default:
            return false;
        }
      },
    }),
    {
      name: 'order-form-store',
    }
  )
);