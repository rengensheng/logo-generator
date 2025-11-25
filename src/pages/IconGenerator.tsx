import { useState, useRef } from 'react';
import { Icon } from '@iconify/react';
import * as LucideIcons from 'lucide-react';
import { toPng } from 'html-to-image';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

interface CanvasConfig {
  backgroundColor: string;
  borderRadius: number;
  shadow: {
    enabled: boolean;
    x: number;
    y: number;
    blur: number;
    color: string;
  };
  size: number;
}

interface IconConfig {
  source: 'iconify' | 'lucide';
  name: string;
  color: string;
  size: number;
  multiColor: boolean;
}

const Label = ({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) => (
  <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
    {children}
  </label>
);

export default function IconGenerator() {
  const canvasRef = useRef<HTMLDivElement>(null);

  const [canvasConfig, setCanvasConfig] = useState<CanvasConfig>({
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadow: {
      enabled: true,
      x: 0,
      y: 4,
      blur: 12,
      color: 'rgba(0, 0, 0, 0.1)',
    },
    size: 256,
  });

  const [iconConfig, setIconConfig] = useState<IconConfig>({
    source: 'lucide',
    name: 'Heart',
    color: '#ff0000',
    size: 128,
    multiColor: false,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [iconifySearch, setIconifySearch] = useState('');

  // 获取 Lucide 图标列表
  const lucideIconNames = Object.keys(LucideIcons).filter(
    (name) => name !== 'createLucideIcon' && !name.startsWith('Lucide')
  );

  const filteredLucideIcons = lucideIconNames.filter((name) =>
    name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportToPNG = async () => {
    if (canvasRef.current) {
      try {
        const dataUrl = await toPng(canvasRef.current, {
          cacheBust: true,
          pixelRatio: 2,
        });

        const link = document.createElement('a');
        link.download = `icon-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Failed to export image:', err);
      }
    }
  };

  const renderIcon = () => {
    if (iconConfig.source === 'iconify') {
      return (
        <Icon
          icon={iconConfig.name}
          style={{
            color: iconConfig.multiColor ? undefined : iconConfig.color,
            fontSize: iconConfig.size,
          }}
        />
      );
    } else {
      const LucideIcon = LucideIcons[iconConfig.name as keyof typeof LucideIcons] as any;
      if (!LucideIcon) return null;

      return (
        <LucideIcon
          size={iconConfig.size}
          color={iconConfig.color}
          strokeWidth={2}
        />
      );
    }
  };

  const shadowStyle = canvasConfig.shadow.enabled
    ? `${canvasConfig.shadow.x}px ${canvasConfig.shadow.y}px ${canvasConfig.shadow.blur}px ${canvasConfig.shadow.color}`
    : 'none';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">图标生成器</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：图标选择 */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">图标选择</h2>

              {/* 图标源选择 */}
              <div className="mb-4">
                <Label>图标来源</Label>
                <div className="flex gap-2 mt-2">
                  <Button
                    variant={iconConfig.source === 'lucide' ? 'primary' : 'secondary'}
                    onClick={() => setIconConfig({ ...iconConfig, source: 'lucide', name: 'Heart' })}
                  >
                    Lucide
                  </Button>
                  <Button
                    variant={iconConfig.source === 'iconify' ? 'primary' : 'secondary'}
                    onClick={() => setIconConfig({ ...iconConfig, source: 'iconify', name: 'mdi:heart' })}
                  >
                    Iconify
                  </Button>
                </div>
              </div>

              {/* Lucide 图标搜索 */}
              {iconConfig.source === 'lucide' && (
                <div className="mb-4">
                  <Label htmlFor="lucide-search">搜索图标</Label>
                  <Input
                    id="lucide-search"
                    type="text"
                    placeholder="搜索 Lucide 图标..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <div className="mt-4 grid grid-cols-4 gap-2 max-h-96 overflow-y-auto border rounded p-2">
                    {filteredLucideIcons.slice(0, 40).map((name) => {
                      const IconComponent = LucideIcons[name as keyof typeof LucideIcons] as any;
                      return (
                        <button
                          key={name}
                          onClick={() => setIconConfig({ ...iconConfig, name })}
                          className={`p-3 rounded hover:bg-gray-100 flex items-center justify-center ${
                            iconConfig.name === name ? 'bg-blue-100 ring-2 ring-blue-500' : ''
                          }`}
                          title={name}
                        >
                          <IconComponent size={24} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Iconify 图标搜索 */}
              {iconConfig.source === 'iconify' && (
                <div className="mb-4">
                  <Label htmlFor="iconify-search">Iconify 图标名称</Label>
                  <Input
                    id="iconify-search"
                    type="text"
                    placeholder="例如: mdi:heart, carbon:user, etc."
                    value={iconifySearch}
                    onChange={(e) => {
                      setIconifySearch(e.target.value);
                      if (e.target.value) {
                        setIconConfig({ ...iconConfig, name: e.target.value });
                      }
                    }}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    访问 <a href="https://icon-sets.iconify.design/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Iconify</a> 浏览图标
                  </p>
                </div>
              )}
            </div>

            {/* 图标配置 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">图标配置</h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="icon-size">图标大小: {iconConfig.size}px</Label>
                  <input
                    id="icon-size"
                    type="range"
                    min="32"
                    max="200"
                    value={iconConfig.size}
                    onChange={(e) => setIconConfig({ ...iconConfig, size: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="icon-color">图标颜色</Label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={iconConfig.multiColor}
                        onChange={(e) => setIconConfig({ ...iconConfig, multiColor: e.target.checked })}
                        className="rounded"
                      />
                      <span className="text-sm">多色</span>
                    </label>
                  </div>
                  {!iconConfig.multiColor && (
                    <div className="flex gap-2">
                      <input
                        id="icon-color"
                        type="color"
                        value={iconConfig.color}
                        onChange={(e) => setIconConfig({ ...iconConfig, color: e.target.value })}
                        className="h-10 w-20"
                      />
                      <Input
                        type="text"
                        value={iconConfig.color}
                        onChange={(e) => setIconConfig({ ...iconConfig, color: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 中间：预览画布 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">预览</h2>
              <div className="flex items-center justify-center bg-gray-100 rounded-lg p-8">
                <div
                  ref={canvasRef}
                  style={{
                    width: canvasConfig.size,
                    height: canvasConfig.size,
                    backgroundColor: canvasConfig.backgroundColor,
                    borderRadius: canvasConfig.borderRadius,
                    boxShadow: shadowStyle,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {renderIcon()}
                </div>
              </div>

              <div className="mt-6">
                <Button onClick={exportToPNG} variant="primary" className="w-full">
                  导出为 PNG
                </Button>
              </div>
            </div>
          </div>

          {/* 右侧：画布配置 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">画布配置</h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="canvas-size">画布大小: {canvasConfig.size}px</Label>
                  <input
                    id="canvas-size"
                    type="range"
                    min="128"
                    max="512"
                    step="16"
                    value={canvasConfig.size}
                    onChange={(e) => setCanvasConfig({ ...canvasConfig, size: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>

                <div>
                  <Label htmlFor="bg-color">背景颜色</Label>
                  <div className="flex gap-2">
                    <input
                      id="bg-color"
                      type="color"
                      value={canvasConfig.backgroundColor}
                      onChange={(e) => setCanvasConfig({ ...canvasConfig, backgroundColor: e.target.value })}
                      className="h-10 w-20"
                    />
                    <Input
                      type="text"
                      value={canvasConfig.backgroundColor}
                      onChange={(e) => setCanvasConfig({ ...canvasConfig, backgroundColor: e.target.value })}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="border-radius">圆角: {canvasConfig.borderRadius}px</Label>
                  <input
                    id="border-radius"
                    type="range"
                    min="0"
                    max="128"
                    value={canvasConfig.borderRadius}
                    onChange={(e) => setCanvasConfig({ ...canvasConfig, borderRadius: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>阴影</Label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={canvasConfig.shadow.enabled}
                        onChange={(e) => setCanvasConfig({
                          ...canvasConfig,
                          shadow: { ...canvasConfig.shadow, enabled: e.target.checked }
                        })}
                        className="rounded"
                      />
                      <span className="text-sm">启用</span>
                    </label>
                  </div>

                  {canvasConfig.shadow.enabled && (
                    <div className="space-y-3 pl-4 border-l-2 border-gray-200">
                      <div>
                        <Label htmlFor="shadow-x">X 偏移: {canvasConfig.shadow.x}px</Label>
                        <input
                          id="shadow-x"
                          type="range"
                          min="-20"
                          max="20"
                          value={canvasConfig.shadow.x}
                          onChange={(e) => setCanvasConfig({
                            ...canvasConfig,
                            shadow: { ...canvasConfig.shadow, x: parseInt(e.target.value) }
                          })}
                          className="w-full"
                        />
                      </div>

                      <div>
                        <Label htmlFor="shadow-y">Y 偏移: {canvasConfig.shadow.y}px</Label>
                        <input
                          id="shadow-y"
                          type="range"
                          min="-20"
                          max="20"
                          value={canvasConfig.shadow.y}
                          onChange={(e) => setCanvasConfig({
                            ...canvasConfig,
                            shadow: { ...canvasConfig.shadow, y: parseInt(e.target.value) }
                          })}
                          className="w-full"
                        />
                      </div>

                      <div>
                        <Label htmlFor="shadow-blur">模糊: {canvasConfig.shadow.blur}px</Label>
                        <input
                          id="shadow-blur"
                          type="range"
                          min="0"
                          max="40"
                          value={canvasConfig.shadow.blur}
                          onChange={(e) => setCanvasConfig({
                            ...canvasConfig,
                            shadow: { ...canvasConfig.shadow, blur: parseInt(e.target.value) }
                          })}
                          className="w-full"
                        />
                      </div>

                      <div>
                        <Label htmlFor="shadow-color">阴影颜色</Label>
                        <Input
                          id="shadow-color"
                          type="text"
                          value={canvasConfig.shadow.color}
                          onChange={(e) => setCanvasConfig({
                            ...canvasConfig,
                            shadow: { ...canvasConfig.shadow, color: e.target.value }
                          })}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
