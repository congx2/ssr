'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useOrderFormStore } from '@/store/orderStore';
import { AddressFormRadix, AddressCard } from './AddressFormRadix';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { PickupMethod, CountryCode } from '@/types/order';
import {
  Package,
  Truck,
  Clock,
  Send,
  User,
  MapPin,
  Calendar,
  Box,
  Zap,
  Plus,
  Check,
  Loader2,
  CreditCard
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// Define the form schema using Zod
const orderFormSchema = z.object({
  senderAddress: z.object({
    name: z.string().min(1, '请输入寄件人姓名'),
    countryCode: z.nativeEnum(CountryCode),
    phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的手机号码'),
    province: z.string().min(1, '请选择省份'),
    city: z.string().min(1, '请选择城市'),
    district: z.string().min(1, '请选择区县'),
    detailAddress: z.string().min(1, '请输入详细地址'),
    companyName: z.string().optional(),
  }),
  receiverAddress: z.object({
    name: z.string().min(1, '请输入收件人姓名'),
    countryCode: z.nativeEnum(CountryCode),
    phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的手机号码'),
    province: z.string().min(1, '请选择省份'),
    city: z.string().min(1, '请选择城市'),
    district: z.string().min(1, '请选择区县'),
    detailAddress: z.string().min(1, '请输入详细地址'),
    companyName: z.string().optional(),
  }),
  pickupMethod: z.nativeEnum(PickupMethod).refine(val => val !== undefined, {
    message: '请选择上门方式',
  }),
  itemInfo: z.object({
    name: z.string().min(1, '请输入物品名称'),
    quantity: z.number().min(1, '物品数量必须大于0'),
    weight: z.number().min(0.1, '物品重量必须大于0'),
    volume: z.number().min(1, '物品体积必须大于0'),
  }),
  selectedServiceProduct: z.string().min(1, '请选择时效产品'),
  agreementAccepted: z.boolean().refine(val => val === true, {
    message: '请阅读并同意服务协议',
  }),
});

type OrderFormValues = z.infer<typeof orderFormSchema>;

export function ExpressOrderFormRadix() {
  const {
    timeSlots,
    serviceProducts,
    valueAddedServices,
    priceEstimate,
    loading,
    loadTimeSlots,
    loadServiceProducts,
    loadValueAddedServices,
    calculatePrice,
    submitOrder,
  } = useOrderFormStore();

  const [currentStep, setCurrentStep] = useState(1);

  // Initialize React Hook Form
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      senderAddress: {
        name: '',
        countryCode: CountryCode.CHINA,
        phone: '',
        province: '',
        city: '',
        district: '',
        detailAddress: '',
        companyName: '',
      },
      receiverAddress: {
        name: '',
        countryCode: CountryCode.CHINA,
        phone: '',
        province: '',
        city: '',
        district: '',
        detailAddress: '',
        companyName: '',
      },
      pickupMethod: undefined,
      itemInfo: {
        name: '',
        quantity: 1,
        weight: 0,
        volume: 0,
      },
      selectedServiceProduct: '',
      agreementAccepted: false,
    },
    mode: 'onChange',
  });

  const { watch } = form;
  const watchedValues = watch();

  // 初始化数据
  useEffect(() => {
    loadServiceProducts();
    loadValueAddedServices();
  }, [loadServiceProducts, loadValueAddedServices]);

  // 当选择快递员上门时加载时间段
  useEffect(() => {
    if (watchedValues.pickupMethod === PickupMethod.COURIER_PICKUP && timeSlots.length === 0) {
      loadTimeSlots();
    }
  }, [watchedValues.pickupMethod, timeSlots.length, loadTimeSlots]);

  // 处理订单提交
  const onSubmit = async (data: OrderFormValues) => {
    try {
      const response = await submitOrder();
      if (response.success) {
        toast.success('订单提交成功！');
        form.reset();
        setCurrentStep(1);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error('订单提交失败，请重试');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">快递下单</h1>
        <p className="text-gray-600">请按步骤填写快递信息，我们将为您提供最优质的服务</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          
          {/* 步骤1: 寄件地址 */}
          <AddressFormRadix
            title="寄件人信息"
            form={form}
            addressPrefix="senderAddress"
            icon={<Send className="w-5 h-5 text-blue-600" />}
          />

          {/* 步骤2: 收件地址 */}
          <AddressFormRadix
            title="收件人信息"
            form={form}
            addressPrefix="receiverAddress"
            icon={<Package className="w-5 h-5 text-green-600" />}
          />

          {/* 步骤3: 上门方式 */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <Truck className="w-5 h-5 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">选择上门方式</h3>
            </div>

            <FormField
              control={form.control}
              name="pickupMethod"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      <div className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300">
                        <RadioGroupItem value={PickupMethod.COURIER_PICKUP} id="courier" />
                        <label htmlFor="courier" className="flex-1 cursor-pointer">
                          <div className="flex items-center mb-2">
                            <Truck className="w-5 h-5 text-blue-600 mr-2" />
                            <span className="font-medium">快递员上门</span>
                          </div>
                          <p className="text-sm text-gray-600">
                            快递员会在您选择的时间段上门取件，方便快捷
                          </p>
                        </label>
                      </div>

                      <div className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300">
                        <RadioGroupItem value={PickupMethod.SELF_SEND} id="self" />
                        <label htmlFor="self" className="flex-1 cursor-pointer">
                          <div className="flex items-center mb-2">
                            <Package className="w-5 h-5 text-green-600 mr-2" />
                            <span className="font-medium">自寄</span>
                          </div>
                          <p className="text-sm text-gray-600">
                            您可以将包裹送到就近的快递网点或快递柜
                          </p>
                        </label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* 步骤4: 物品信息 */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <Box className="w-5 h-5 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">物品信息</h3>
            </div>

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="itemInfo.name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>物品名称 *</FormLabel>
                    <FormControl>
                      <Input placeholder="请输入物品名称" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="itemInfo.quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>数量 *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="itemInfo.weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>重量 (kg) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0.1}
                          step={0.1}
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="itemInfo.volume"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>体积 (cm³) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {/* 步骤5: 时效产品 */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <Zap className="w-5 h-5 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">选择时效产品</h3>
            </div>

            {loading.serviceProducts ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-2" />
                <span className="text-gray-600">加载产品...</span>
              </div>
            ) : (
              <FormField
                control={form.control}
                name="selectedServiceProduct"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="space-y-3"
                      >
                        {serviceProducts.map((product) => (
                          <div
                            key={product.id}
                            className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300"
                          >
                            <RadioGroupItem value={product.id} id={product.id} />
                            <label htmlFor={product.id} className="flex-1 cursor-pointer">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium">{product.name}</span>
                                <span className="text-blue-600 font-bold">¥{product.price}</span>
                              </div>
                              <p className="text-sm text-gray-600">{product.description}</p>
                            </label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          {/* 价格显示 */}
          {priceEstimate && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center mb-4">
                <CreditCard className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">价格详情</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">基础运费</span>
                  <span>¥{priceEstimate.basePrice}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>总计</span>
                  <span className="text-blue-600">¥{priceEstimate.totalPrice}</span>
                </div>
              </div>
            </div>
          )}

          {/* 协议勾选 */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <FormField
              control={form.control}
              name="agreementAccepted"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm text-gray-700">
                      我已阅读并同意
                      <a href="#" className="text-blue-600 hover:underline mx-1">
                        《快递服务协议》
                      </a>
                      和
                      <a href="#" className="text-blue-600 hover:underline mx-1">
                        《隐私政策》
                      </a>
                    </FormLabel>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={loading.orderSubmission || !watchedValues.agreementAccepted}
              className="bg-green-600 hover:bg-green-700 px-8 py-3"
            >
              {loading.orderSubmission ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  提交中...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  确认下单
                </>
              )}
            </Button>
          </div>

        </form>
      </Form>

      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </div>
  );
}