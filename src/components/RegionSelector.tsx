import React, { useEffect, useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { Region } from '@/types/order';
import { useOrderFormStore } from '@/store/orderStore';

interface RegionSelectorProps {
  value: {
    province: string;
    city: string;
    district: string;
  };
  onChange: (value: { province: string; city: string; district: string }) => void;
  disabled?: boolean;
  className?: string;
}

export function RegionSelector({ value, onChange, disabled = false, className = '' }: RegionSelectorProps) {
  const { regions, loadRegions, loading } = useOrderFormStore();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState<Region | null>(null);
  const [selectedCity, setSelectedCity] = useState<Region | null>(null);

  useEffect(() => {
    if (regions.length === 0 && !loading.regions) {
      loadRegions();
    }
  }, [regions.length, loading.regions, loadRegions]);

  useEffect(() => {
    // 根据当前值设置选中的省市
    if (value.province && regions.length > 0) {
      const province = regions.find(p => p.name === value.province);
      setSelectedProvince(province || null);
      
      if (province && value.city) {
        const city = province.children?.find(c => c.name === value.city);
        setSelectedCity(city || null);
      }
    }
  }, [value, regions]);

  const handleProvinceSelect = (province: Region) => {
    setSelectedProvince(province);
    setSelectedCity(null);
    onChange({
      province: province.name,
      city: '',
      district: '',
    });
  };

  const handleCitySelect = (city: Region) => {
    setSelectedCity(city);
    onChange({
      ...value,
      city: city.name,
      district: '',
    });
  };

  const handleDistrictSelect = (district: Region) => {
    onChange({
      ...value,
      district: district.name,
    });
    setIsOpen(false);
  };

  const getDisplayText = () => {
    if (value.province && value.city && value.district) {
      return `${value.province} ${value.city} ${value.district}`;
    }
    if (value.province && value.city) {
      return `${value.province} ${value.city}`;
    }
    if (value.province) {
      return value.province;
    }
    return '请选择省市区';
  };

  if (loading.regions) {
    return (
      <div className={`relative ${className}`}>
        <div className="flex items-center justify-between w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
          <span className="text-gray-500">加载中...</span>
          <div className="w-4 h-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center justify-between w-full px-3 py-2 border rounded-md transition-colors ${
          disabled
            ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
            : 'border-gray-300 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
        }`}
      >
        <div className="flex items-center">
          <MapPin className="w-4 h-4 mr-2 text-gray-400" />
          <span className={value.province ? 'text-gray-900' : 'text-gray-500'}>
            {getDisplayText()}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${
            isOpen ? 'transform rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg">
          <div className="flex">
            {/* 省份列表 */}
            <div className="flex-1 border-r border-gray-200">
              <div className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 border-b border-gray-200">
                省份
              </div>
              <div className="max-h-48 overflow-y-auto">
                {regions.map((province) => (
                  <button
                    key={province.id}
                    type="button"
                    onClick={() => handleProvinceSelect(province)}
                    className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                      selectedProvince?.id === province.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-900'
                    }`}
                  >
                    {province.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 城市列表 */}
            {selectedProvince?.children && (
              <div className="flex-1 border-r border-gray-200">
                <div className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 border-b border-gray-200">
                  城市
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {selectedProvince.children.map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => handleCitySelect(city)}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                        selectedCity?.id === city.id
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-900'
                      }`}
                    >
                      {city.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 区县列表 */}
            {selectedCity?.children && (
              <div className="flex-1">
                <div className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 border-b border-gray-200">
                  区县
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {selectedCity.children.map((district) => (
                    <button
                      key={district.id}
                      type="button"
                      onClick={() => handleDistrictSelect(district)}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                        value.district === district.name
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-900'
                      }`}
                    >
                      {district.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 点击外部关闭 */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}