import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Address, CountryCode } from '@/types/order';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { RegionSelector } from './RegionSelector';
import { User, Building, MapPin, Phone } from 'lucide-react';

interface AddressFormProps {
  title: string;
  form: UseFormReturn<any>;
  addressPrefix: string; // e.g., 'senderAddress' or 'receiverAddress'
  icon?: React.ReactNode;
}

const countryCodeOptions = [
  { value: CountryCode.CHINA, label: '中国大陆 +86' },
  { value: CountryCode.HONG_KONG, label: '香港 +852' },
  { value: CountryCode.MACAO, label: '澳门 +853' },
  { value: CountryCode.TAIWAN, label: '台湾 +886' },
];

export function AddressFormRadix({
  title,
  form,
  addressPrefix,
  icon
}: AddressFormProps) {
  const handleRegionChange = (region: { province: string; city: string; district: string }) => {
    form.setValue(`${addressPrefix}.province`, region.province);
    form.setValue(`${addressPrefix}.city`, region.city);
    form.setValue(`${addressPrefix}.district`, region.district);
  };

  const currentRegion = {
    province: form.watch(`${addressPrefix}.province`) || '',
    city: form.watch(`${addressPrefix}.city`) || '',
    district: form.watch(`${addressPrefix}.district`) || '',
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
          <FormField
            control={form.control}
            name={`${addressPrefix}.name`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center">
                  <User className="w-4 h-4 mr-1" />
                  姓名
                  <span className="text-red-500 ml-1">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="请输入联系人姓名"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="space-y-2">
            <Label className="flex items-center text-sm font-medium">
              <Phone className="w-4 h-4 mr-1" />
              联系电话
              <span className="text-red-500 ml-1">*</span>
            </Label>
            <div className="flex space-x-2">
              <FormField
                control={form.control}
                name={`${addressPrefix}.countryCode`}
                render={({ field }) => (
                  <FormItem className="w-40">
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {countryCodeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name={`${addressPrefix}.phone`}
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="请输入手机号码"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        {/* 第二行：地区选择 */}
        <div>
          <Label className="flex items-center text-sm font-medium mb-2">
            <MapPin className="w-4 h-4 mr-1" />
            所在地区
            <span className="text-red-500 ml-1">*</span>
          </Label>
          <RegionSelector
            value={currentRegion}
            onChange={handleRegionChange}
          />
          {/* Region validation errors will be handled by individual FormField components */}
        </div>

        {/* 第三行：详细地址 */}
        <FormField
          control={form.control}
          name={`${addressPrefix}.detailAddress`}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center">
                <Building className="w-4 h-4 mr-1" />
                详细地址
                <span className="text-red-500 ml-1">*</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="请输入详细地址，如街道、门牌号、楼层等"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 第四行：公司名称（可选） */}
        <FormField
          control={form.control}
          name={`${addressPrefix}.companyName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center">
                <Building className="w-4 h-4 mr-1" />
                公司名称
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="公司名称（选填）"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                此项为可选，如果是公司业务请填写
              </FormDescription>
            </FormItem>
          )}
        />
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
          <Button
            variant="ghost"
            onClick={onEdit}
            className="mt-2 text-blue-600 hover:text-blue-700"
          >
            点击填写
          </Button>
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
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="text-blue-600 hover:text-blue-700"
          >
            编辑
          </Button>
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