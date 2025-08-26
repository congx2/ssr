import React from 'react';
import { Address, CountryCode } from '@/types/order';
import { Input, PhoneInput, Textarea } from './FormInputs';
import { RegionSelector } from './RegionSelector';
import { User, Building, MapPin } from 'lucide-react';

interface AddressFormProps {
  title: string;
  address: Address;
  onChange: (address: Partial<Address>) => void;
  errors: { [key: string]: string | undefined };
  onFieldFocus?: (fieldName: string) => void;
  icon?: React.ReactNode;
}

export function AddressForm({
  title,
  address,
  onChange,
  errors,
  onFieldFocus,
  icon
}: AddressFormProps) {
  const handleRegionChange = (region: { province: string; city: string; district: string }) => {
    onChange({
      province: region.province,
      city: region.city,
      district: region.district,
    });
    onFieldFocus?.('region');
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        {icon || <MapPin className="w-5 h-5 text-blue-600 mr-2" />}
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>

      <div className="space-y-4">
        {/* 第一行：姓名和电话 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Input
              label="姓名"
              value={address.name}
              onChange={(e) => {
                onChange({ name: e.target.value });
                onFieldFocus?.('name');
              }}
              placeholder="请输入联系人姓名"
              error={errors.name}
              required
              onFocus={() => onFieldFocus?.('name')}
            />
          </div>
          
          <div>
            <PhoneInput
              label="联系电话"
              countryCode={address.countryCode}
              phone={address.phone}
              onCountryCodeChange={(code) => onChange({ countryCode: code })}
              onPhoneChange={(phone) => {
                onChange({ phone });
                onFieldFocus?.('phone');
              }}
              error={errors.phone}
              required
            />
          </div>
        </div>

        {/* 第二行：地区选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            所在地区
            <span className="text-red-500 ml-1">*</span>
          </label>
          <RegionSelector
            value={{
              province: address.province,
              city: address.city,
              district: address.district,
            }}
            onChange={handleRegionChange}
          />
          {(errors.province || errors.city || errors.district) && (
            <p className="text-sm text-red-600 mt-1">
              {errors.province || errors.city || errors.district}
            </p>
          )}
        </div>

        {/* 第三行：详细地址 */}
        <div>
          <Textarea
            label="详细地址"
            value={address.detailAddress}
            onChange={(e) => {
              onChange({ detailAddress: e.target.value });
              onFieldFocus?.('detailAddress');
            }}
            placeholder="请输入详细地址，如街道、门牌号、楼层等"
            rows={3}
            error={errors.detailAddress}
            required
            onFocus={() => onFieldFocus?.('detailAddress')}
          />
        </div>

        {/* 第四行：公司名称（可选） */}
        <div>
          <Input
            label="公司名称"
            value={address.companyName || ''}
            onChange={(e) => {
              onChange({ companyName: e.target.value });
              onFieldFocus?.('companyName');
            }}
            placeholder="公司名称（选填）"
            onFocus={() => onFieldFocus?.('companyName')}
          />
        </div>
      </div>
    </div>
  );
}

// 地址卡片组件（用于显示已填写的地址信息）
interface AddressCardProps {
  title: string;
  address: Address;
  onEdit?: () => void;
  icon?: React.ReactNode;
}

export function AddressCard({ title, address, onEdit, icon }: AddressCardProps) {
  const isComplete = address.name && 
    address.phone && 
    address.province && 
    address.city && 
    address.district && 
    address.detailAddress;

  if (!isComplete) {
    return (
      <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <div className="flex items-center justify-center mb-2">
          {icon || <MapPin className="w-5 h-5 text-gray-400" />}
        </div>
        <p className="text-gray-500 text-sm">{title}信息未完善</p>
        {onEdit && (
          <button
            onClick={onEdit}
            className="mt-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            点击填写
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          {icon || <MapPin className="w-4 h-4 text-blue-600 mr-2" />}
          <span className="font-medium text-gray-900">{title}</span>
        </div>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            编辑
          </button>
        )}
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center">
          <User className="w-4 h-4 text-gray-400 mr-2" />
          <span className="text-gray-900">{address.name}</span>
          <span className="text-gray-500 ml-2">+{address.countryCode} {address.phone}</span>
        </div>

        <div className="flex items-start">
          <MapPin className="w-4 h-4 text-gray-400 mr-2 mt-0.5" />
          <div className="text-gray-700">
            <div>{address.province} {address.city} {address.district}</div>
            <div className="mt-1">{address.detailAddress}</div>
          </div>
        </div>

        {address.companyName && (
          <div className="flex items-center">
            <Building className="w-4 h-4 text-gray-400 mr-2" />
            <span className="text-gray-700">{address.companyName}</span>
          </div>
        )}
      </div>
    </div>
  );
}