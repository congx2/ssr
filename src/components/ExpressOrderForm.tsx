'use client';

import React, { useEffect, useState } from 'react';
import { useOrderFormStore } from '@/store/orderStore';
import { AddressForm, AddressCard } from './AddressForm';
import { Input, NumberInput } from './FormInputs';
import { PickupMethod, TimeSlot, ServiceProduct, ValueAddedService } from '@/types/order';
import {
  Package,
  Truck,
  Clock,
  Shield,
  CheckCircle,
  AlertTriangle,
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

const STEPS = [
  { id: 1, title: '寄件地址', icon: User },
  { id: 2, title: '收件地址', icon: MapPin },
  { id: 3, title: '上门方式', icon: Truck },
  { id: 4, title: '上门时间', icon: Calendar },
  { id: 5, title: '物品信息', icon: Box },
  { id: 6, title: '时效产品', icon: Zap },
  { id: 7, title: '增值服务', icon: Plus },
  { id: 8, title: '确认下单', icon: Check },
];

export function ExpressOrderForm() {
  const {
    // 状态
    senderAddress,
    receiverAddress,
    pickupMethod,
    pickupTimeSlot,
    itemInfo,
    selectedServiceProduct,
    selectedValueAddedServices,
    agreementAccepted,
    priceEstimate,
    formErrors,
    loading,
    
    // 基础数据
    timeSlots,
    serviceProducts,
    valueAddedServices,
    
    // Actions
    updateSenderAddress,
    updateReceiverAddress,
    setPickupMethod,
    setPickupTimeSlot,
    updateItemInfo,
    selectServiceProduct,
    toggleValueAddedService,
    setAgreementAccepted,
    clearFieldError,
    
    // 加载函数
    loadTimeSlots,
    loadServiceProducts,
    loadValueAddedServices,
    
    // 业务函数
    validateForm,
    submitOrder,
    isStepCompleted,
  } = useOrderFormStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [expandedStep, setExpandedStep] = useState<number | null>(1);

  // 初始化数据
  useEffect(() => {
    loadServiceProducts();
    loadValueAddedServices();
  }, [loadServiceProducts, loadValueAddedServices]);

  // 当选择快递员上门时加载时间段
  useEffect(() => {
    if (pickupMethod === PickupMethod.COURIER_PICKUP && timeSlots.length === 0) {
      loadTimeSlots();
    }
  }, [pickupMethod, timeSlots.length, loadTimeSlots]);

  // 处理步骤点击
  const handleStepClick = (stepId: number) => {
    // 检查前置条件
    const canAccess = checkStepAccess(stepId);
    if (!canAccess) {
      return;
    }
    
    setCurrentStep(stepId);
    setExpandedStep(stepId);
  };

  // 检查步骤访问权限
  const checkStepAccess = (stepId: number): boolean => {
    switch (stepId) {
      case 1:
      case 2:
      case 3:
        return true;
      case 4: // 上门时间需要先完成前3步
        return isStepCompleted(1) && isStepCompleted(2) && isStepCompleted(3);
      case 5:
        return isStepCompleted(1) && isStepCompleted(2) && isStepCompleted(3) && isStepCompleted(4);
      case 6: // 时效产品需要先填写物品信息
        return isStepCompleted(5);
      case 7:
      case 8:
        return isStepCompleted(6);
      default:
        return false;
    }
  };

  // 下一步
  const handleNext = () => {
    if (currentStep < 8) {
      const nextStep = currentStep + 1;
      if (checkStepAccess(nextStep)) {
        setCurrentStep(nextStep);
        setExpandedStep(nextStep);
      }
    }
  };

  // 上一步
  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setExpandedStep(currentStep - 1);
    }
  };

  // 处理表单字段聚焦
  const handleFieldFocus = (fieldName: string, addressType?: 'sender' | 'receiver') => {
    if (addressType) {
      clearFieldError(`${addressType}Address.${fieldName}`);
    } else {
      clearFieldError(fieldName);
    }
  };

  // 处理订单提交
  const handleSubmit = async () => {
    const response = await submitOrder();
    if (response.success) {
      // 可以跳转到订单详情页或成功页面
      console.log('订单提交成功，订单号：', response.orderId);
    }
  };

  // 渲染步骤指示器
  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = isStepCompleted(step.id);
          const isCurrent = currentStep === step.id;
          const canAccess = checkStepAccess(step.id);
          const IconComponent = step.icon;

          return (
            <div key={step.id} className="flex items-center">
              <button
                onClick={() => handleStepClick(step.id)}
                disabled={!canAccess}
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                  !canAccess
                    ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                    : isCompleted
                    ? 'border-green-500 bg-green-500 text-white'
                    : isCurrent
                    ? 'border-blue-500 bg-blue-500 text-white'
                    : 'border-gray-300 bg-white text-gray-500 hover:border-blue-400'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <IconComponent className="w-5 h-5" />
                )}
              </button>
              
              <div className={`ml-2 ${canAccess ? '' : 'opacity-50'}`}>
                <div className={`text-sm font-medium ${
                  isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {step.title}
                </div>
              </div>

              {index < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 ${
                  isCompleted ? 'bg-green-500' : 'bg-gray-200'
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // 渲染寄件地址步骤
  const renderSenderAddressStep = () => (
    <AddressForm
      title="寄件人信息"
      address={senderAddress}
      onChange={updateSenderAddress}
      errors={{
        name: formErrors['senderAddress.name'] || '',
        phone: formErrors['senderAddress.phone'] || '',
        province: formErrors['senderAddress.province'] || '',
        city: formErrors['senderAddress.city'] || '',
        district: formErrors['senderAddress.district'] || '',
        detailAddress: formErrors['senderAddress.detailAddress'] || '',
      }}
      onFieldFocus={(field) => handleFieldFocus(field, 'sender')}
      icon={<Send className="w-5 h-5 text-blue-600" />}
    />
  );

  // 渲染收件地址步骤
  const renderReceiverAddressStep = () => (
    <AddressForm
      title="收件人信息"
      address={receiverAddress}
      onChange={updateReceiverAddress}
      errors={{
        name: formErrors['receiverAddress.name'] || '',
        phone: formErrors['receiverAddress.phone'] || '',
        province: formErrors['receiverAddress.province'] || '',
        city: formErrors['receiverAddress.city'] || '',
        district: formErrors['receiverAddress.district'] || '',
        detailAddress: formErrors['receiverAddress.detailAddress'] || '',
      }}
      onFieldFocus={(field) => handleFieldFocus(field, 'receiver')}
      icon={<Package className="w-5 h-5 text-green-600" />}
    />
  );

  // 渲染上门方式步骤
  const renderPickupMethodStep = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <Truck className="w-5 h-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-gray-900">选择上门方式</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => setPickupMethod(PickupMethod.COURIER_PICKUP)}
          className={`p-4 border-2 rounded-lg text-left transition-all ${
            pickupMethod === PickupMethod.COURIER_PICKUP
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center mb-2">
            <Truck className="w-5 h-5 text-blue-600 mr-2" />
            <span className="font-medium">快递员上门</span>
          </div>
          <p className="text-sm text-gray-600">
            快递员会在您选择的时间段上门取件，方便快捷
          </p>
        </button>

        <button
          onClick={() => setPickupMethod(PickupMethod.SELF_SEND)}
          className={`p-4 border-2 rounded-lg text-left transition-all ${
            pickupMethod === PickupMethod.SELF_SEND
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center mb-2">
            <Package className="w-5 h-5 text-green-600 mr-2" />
            <span className="font-medium">自寄</span>
          </div>
          <p className="text-sm text-gray-600">
            您可以将包裹送到就近的快递网点或快递柜
          </p>
        </button>
      </div>
    </div>
  );

  // 渲染上门时间步骤
  const renderTimeSlotStep = () => {
    if (pickupMethod === PickupMethod.SELF_SEND) {
      return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <Clock className="w-5 h-5 text-gray-400 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">上门时间</h3>
          </div>
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">您选择了自寄，无需预约上门时间</p>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <Clock className="w-5 h-5 text-blue-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">选择上门时间</h3>
        </div>

        {loading.timeSlots ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-2" />
            <span className="text-gray-600">加载时间段...</span>
          </div>
        ) : (
          <div className="space-y-3">
            {timeSlots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => setPickupTimeSlot(slot)}
                disabled={!slot.available}
                className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                  !slot.available
                    ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                    : pickupTimeSlot?.id === slot.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-blue-600 mr-2" />
                    <span className="font-medium">{slot.label}</span>
                  </div>
                  {!slot.available && (
                    <span className="text-sm text-red-500">不可选</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  // 渲染物品信息步骤
  const renderItemInfoStep = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <Box className="w-5 h-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-gray-900">物品信息</h3>
      </div>

      <div className="space-y-4">
        <Input
          label="物品名称"
          value={itemInfo.name}
          onChange={(e) => updateItemInfo({ name: e.target.value })}
          placeholder="请输入物品名称"
          required
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <NumberInput
            label="数量"
            value={itemInfo.quantity}
            onChange={(quantity) => updateItemInfo({ quantity })}
            min={1}
            unit="件"
            required
          />

          <NumberInput
            label="重量"
            value={itemInfo.weight}
            onChange={(weight) => updateItemInfo({ weight })}
            min={0.1}
            step={0.1}
            unit="kg"
            required
          />

          <NumberInput
            label="体积"
            value={itemInfo.volume}
            onChange={(volume) => updateItemInfo({ volume })}
            min={1}
            unit="cm³"
            required
          />
        </div>
      </div>
    </div>
  );

  // 渲染时效产品步骤
  const renderServiceProductStep = () => (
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
        <div className="space-y-3">
          {serviceProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => selectServiceProduct(product)}
              className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                selectedServiceProduct?.id === product.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{product.name}</span>
                <span className="text-blue-600 font-bold">¥{product.price}</span>
              </div>
              <p className="text-sm text-gray-600">{product.description}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // 渲染增值服务步骤
  const renderValueAddedServiceStep = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <Plus className="w-5 h-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-gray-900">增值服务</h3>
      </div>

      {loading.valueAddedServices ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-2" />
          <span className="text-gray-600">加载服务...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {valueAddedServices.map((service) => {
            const isSelected = selectedValueAddedServices.some(s => s.id === service.id);
            const isRequired = service.required;

            return (
              <div
                key={service.id}
                className={`p-4 border-2 rounded-lg transition-all ${
                  isRequired
                    ? 'border-orange-200 bg-orange-50'
                    : isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <button
                      onClick={() => !isRequired && toggleValueAddedService(service)}
                      disabled={isRequired}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center mr-3 ${
                        isSelected || isRequired
                          ? 'border-blue-500 bg-blue-500 text-white'
                          : 'border-gray-300'
                      } ${isRequired ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      {(isSelected || isRequired) && <Check className="w-3 h-3" />}
                    </button>
                    <div>
                      <div className="flex items-center">
                        <span className="font-medium">{service.name}</span>
                        {isRequired && (
                          <span className="ml-2 text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded">
                            必选
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{service.description}</p>
                    </div>
                  </div>
                  <span className="text-blue-600 font-bold">¥{service.price}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // 渲染确认下单步骤
  const renderConfirmOrderStep = () => (
    <div className="space-y-6">
      {/* 订单摘要 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">订单摘要</h3>
        
        <div className="space-y-4">
          {/* 地址信息 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AddressCard
              title="寄件人"
              address={senderAddress}
              icon={<Send className="w-4 h-4 text-blue-600" />}
            />
            <AddressCard
              title="收件人"
              address={receiverAddress}
              icon={<Package className="w-4 h-4 text-green-600" />}
            />
          </div>

          {/* 服务信息 */}
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">上门方式：</span>
                <span className="ml-2 font-medium">
                  {pickupMethod === PickupMethod.COURIER_PICKUP ? '快递员上门' : '自寄'}
                </span>
              </div>
              {pickupMethod === PickupMethod.COURIER_PICKUP && pickupTimeSlot && (
                <div>
                  <span className="text-gray-500">上门时间：</span>
                  <span className="ml-2 font-medium">{pickupTimeSlot.label}</span>
                </div>
              )}
              <div>
                <span className="text-gray-500">物品：</span>
                <span className="ml-2 font-medium">
                  {itemInfo.name} × {itemInfo.quantity}
                </span>
              </div>
              <div>
                <span className="text-gray-500">时效：</span>
                <span className="ml-2 font-medium">{selectedServiceProduct?.name}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 价格详情 */}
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
            {priceEstimate.servicePrice > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">增值服务费</span>
                <span>¥{priceEstimate.servicePrice}</span>
              </div>
            )}
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>总计</span>
              <span className="text-blue-600">¥{priceEstimate.totalPrice}</span>
            </div>
          </div>
        </div>
      )}

      {/* 协议勾选 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center">
          <button
            onClick={() => setAgreementAccepted(!agreementAccepted)}
            className={`w-5 h-5 rounded border-2 flex items-center justify-center mr-3 ${
              agreementAccepted
                ? 'border-blue-500 bg-blue-500 text-white'
                : 'border-gray-300'
            }`}
          >
            {agreementAccepted && <Check className="w-3 h-3" />}
          </button>
          <span className="text-sm text-gray-700">
            我已阅读并同意
            <a href="#" className="text-blue-600 hover:underline mx-1">
              《快递服务协议》
            </a>
            和
            <a href="#" className="text-blue-600 hover:underline mx-1">
              《隐私政策》
            </a>
          </span>
        </div>
      </div>
    </div>
  );

  // 渲染当前步骤内容
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return renderSenderAddressStep();
      case 2:
        return renderReceiverAddressStep();
      case 3:
        return renderPickupMethodStep();
      case 4:
        return renderTimeSlotStep();
      case 5:
        return renderItemInfoStep();
      case 6:
        return renderServiceProductStep();
      case 7:
        return renderValueAddedServiceStep();
      case 8:
        return renderConfirmOrderStep();
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">快递下单</h1>
        <p className="text-gray-600">请按步骤填写快递信息，我们将为您提供最优质的服务</p>
      </div>

      {renderStepIndicator()}

      <div className="mb-8">
        {renderStepContent()}
      </div>

      {/* 操作按钮 */}
      <div className="flex justify-between">
        <button
          onClick={handlePrev}
          disabled={currentStep === 1}
          className={`px-6 py-2 rounded-md font-medium transition-colors ${
            currentStep === 1
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          上一步
        </button>

        {currentStep < 8 ? (
          <button
            onClick={handleNext}
            disabled={!isStepCompleted(currentStep)}
            className={`px-6 py-2 rounded-md font-medium transition-colors ${
              !isStepCompleted(currentStep)
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            下一步
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading.orderSubmission || !agreementAccepted}
            className={`px-8 py-2 rounded-md font-medium transition-colors flex items-center ${
              loading.orderSubmission || !agreementAccepted
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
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
          </button>
        )}
      </div>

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