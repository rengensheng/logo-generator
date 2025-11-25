import { useState, useRef } from 'react';
import { Icon } from '@iconify/react';
import * as LucideIcons from 'lucide-react';
import { toPng } from 'html-to-image';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Trash2, MoveUp, MoveDown, Plus } from 'lucide-react';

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

interface IconItem {
  id: string;
  source: 'iconify' | 'lucide';
  name: string;
  color: string;
  size: number;
  multiColor: boolean;
  x: number; // 位置 X (百分比 0-100)
  y: number; // 位置 Y (百分比 0-100)
  rotation: number; // 旋转角度
}

interface TempIconConfig {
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
  const [isDragging, setIsDragging] = useState(false);
  const [_, setDragStart] = useState({ x: 0, y: 0 });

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

  // 画布上的图标列表
  const [icons, setIcons] = useState<IconItem[]>([
    {
      id: 'default-icon',
      source: 'lucide',
      name: 'Heart',
      color: '#ff0000',
      size: 128,
      multiColor: false,
      x: 50,
      y: 50,
      rotation: 0,
    }
  ]);

  // 当前选中的图标 ID
  const [selectedIconId, setSelectedIconId] = useState<string | null>('default-icon');

  // 临时配置(用于添加新图标)
  const [tempIconConfig, setTempIconConfig] = useState<TempIconConfig>({
    source: 'lucide',
    name: 'Heart',
    color: '#ff0000',
    size: 64,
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

  // 添加图标到画布
  const addIconToCanvas = () => {
    const newIcon: IconItem = {
      id: `icon-${Date.now()}`,
      ...tempIconConfig,
      x: 50,
      y: 50,
      rotation: 0,
    };
    setIcons([...icons, newIcon]);
    setSelectedIconId(newIcon.id);
  };

  // 删除图标
  const deleteIcon = (id: string) => {
    setIcons(icons.filter(icon => icon.id !== id));
    if (selectedIconId === id) {
      setSelectedIconId(null);
    }
  };

  // 上移图标层级
  const moveIconUp = (id: string) => {
    const index = icons.findIndex(icon => icon.id === id);
    if (index < icons.length - 1) {
      const newIcons = [...icons];
      [newIcons[index], newIcons[index + 1]] = [newIcons[index + 1], newIcons[index]];
      setIcons(newIcons);
    }
  };

  // 下移图标层级
  const moveIconDown = (id: string) => {
    const index = icons.findIndex(icon => icon.id === id);
    if (index > 0) {
      const newIcons = [...icons];
      [newIcons[index], newIcons[index - 1]] = [newIcons[index - 1], newIcons[index]];
      setIcons(newIcons);
    }
  };

  // 更新选中的图标
  const updateSelectedIcon = (updates: Partial<IconItem>) => {
    if (!selectedIconId) return;
    setIcons(icons.map(icon =>
      icon.id === selectedIconId ? { ...icon, ...updates } : icon
    ));
  };

  // 处理图标拖拽
  const handleIconMouseDown = (e: React.MouseEvent, iconId: string) => {
    e.stopPropagation();
    setSelectedIconId(iconId);
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedIconId || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    // 计算鼠标在画布中的位置百分比
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // 限制在画布范围内
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));

    updateSelectedIcon({ x: clampedX, y: clampedY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const selectedIcon = icons.find(icon => icon.id === selectedIconId);

  const exportToPNG = async () => {
    if (canvasRef.current) {
      try {
        // 导出前临时清除选中状态
        const currentSelection = selectedIconId;
        setSelectedIconId(null);

        // 等待状态更新
        await new Promise(resolve => setTimeout(resolve, 50));

        const dataUrl = await toPng(canvasRef.current, {
          cacheBust: true,
          pixelRatio: 2,
        });

        // 恢复选中状态
        setSelectedIconId(currentSelection);

        const link = document.createElement('a');
        link.download = `logo-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Failed to export image:', err);
      }
    }
  };

  const renderIconComponent = (icon: IconItem) => {
    if (icon.source === 'iconify') {
      return (
        <Icon
          icon={icon.name}
          style={{
            color: icon.multiColor ? undefined : icon.color,
            fontSize: icon.size,
          }}
        />
      );
    } else {
      const LucideIcon = LucideIcons[icon.name as keyof typeof LucideIcons] as any;
      if (!LucideIcon) return null;

      return (
        <LucideIcon
          size={icon.size}
          color={icon.color}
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
          {/* 左侧：图标选择和添加 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">添加图标</h2>

              {/* 图标源选择 */}
              <div className="mb-4">
                <Label>图标来源</Label>
                <div className="flex gap-2 mt-2">
                  <Button
                    variant={tempIconConfig.source === 'lucide' ? 'primary' : 'secondary'}
                    onClick={() => setTempIconConfig({ ...tempIconConfig, source: 'lucide', name: 'Heart' })}
                  >
                    Lucide
                  </Button>
                  <Button
                    variant={tempIconConfig.source === 'iconify' ? 'primary' : 'secondary'}
                    onClick={() => setTempIconConfig({ ...tempIconConfig, source: 'iconify', name: 'mdi:heart' })}
                  >
                    Iconify
                  </Button>
                </div>
              </div>

              {/* Lucide 图标搜索 */}
              {tempIconConfig.source === 'lucide' && (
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
                          onClick={() => {
                            setTempIconConfig({ ...tempIconConfig, name });
                          }}
                          onDoubleClick={() => {
                            setTempIconConfig({ ...tempIconConfig, name });
                            addIconToCanvas();
                          }}
                          className={`p-3 rounded hover:bg-gray-100 flex items-center justify-center ${
                            tempIconConfig.name === name ? 'bg-blue-100 ring-2 ring-blue-500' : ''
                          }`}
                          title={`${name} (双击添加)`}
                        >
                          <IconComponent size={24} />
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">💡 单击选择图标,双击添加到画布</p>
                </div>
              )}

              {/* Iconify 图标搜索 */}
              {tempIconConfig.source === 'iconify' && (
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
                        setTempIconConfig({ ...tempIconConfig, name: e.target.value });
                      }
                    }}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    访问 <a href="https://icon-sets.iconify.design/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Iconify</a> 浏览图标
                  </p>
                </div>
              )}

              {/* 基础配置 */}
              <div className="space-y-4 mb-4">
                <div>
                  <Label htmlFor="temp-icon-size">初始大小: {tempIconConfig.size}px</Label>
                  <input
                    id="temp-icon-size"
                    type="range"
                    min="32"
                    max="200"
                    value={tempIconConfig.size}
                    onChange={(e) => setTempIconConfig({ ...tempIconConfig, size: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="temp-icon-color">初始颜色</Label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={tempIconConfig.multiColor}
                        onChange={(e) => setTempIconConfig({ ...tempIconConfig, multiColor: e.target.checked })}
                        className="rounded"
                      />
                      <span className="text-sm">多色</span>
                    </label>
                  </div>
                  {!tempIconConfig.multiColor && (
                    <div className="flex gap-2">
                      <input
                        id="temp-icon-color"
                        type="color"
                        value={tempIconConfig.color}
                        onChange={(e) => setTempIconConfig({ ...tempIconConfig, color: e.target.value })}
                        className="h-10 w-20"
                      />
                      <Input
                        type="text"
                        value={tempIconConfig.color}
                        onChange={(e) => setTempIconConfig({ ...tempIconConfig, color: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                  )}
                </div>
              </div>

              <Button onClick={addIconToCanvas} variant="primary" className="w-full">
                <Plus size={16} className="mr-2" />
                添加到画布
              </Button>
            </div>
          </div>

          {/* 中间：预览画布 + 图标列表 */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">预览</h2>
              <div className="flex items-center justify-center bg-gray-100 rounded-lg p-8">
                <div
                  ref={canvasRef}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onClick={() => setSelectedIconId(null)}
                  style={{
                    width: canvasConfig.size,
                    height: canvasConfig.size,
                    backgroundColor: canvasConfig.backgroundColor,
                    borderRadius: canvasConfig.borderRadius,
                    boxShadow: shadowStyle,
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: isDragging ? 'grabbing' : 'default',
                  }}
                >
                  {icons.map((icon) => (
                    <div
                      key={icon.id}
                      onMouseDown={(e) => handleIconMouseDown(e, icon.id)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute',
                        left: `${icon.x}%`,
                        top: `${icon.y}%`,
                        transform: `translate(-50%, -50%) rotate(${icon.rotation}deg)`,
                        cursor: isDragging && selectedIconId === icon.id ? 'grabbing' : 'grab',
                        outline: selectedIconId === icon.id ? '2px dashed rgba(59, 130, 246, 0.5)' : 'none',
                        outlineOffset: '4px',
                        userSelect: 'none',
                      }}
                    >
                      {renderIconComponent(icon)}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <Button onClick={exportToPNG} variant="primary" className="w-full">
                  导出为 PNG
                </Button>
                {icons.length > 0 && (
                  <Button
                    onClick={() => {
                      setIcons([]);
                      setSelectedIconId(null);
                    }}
                    variant="secondary"
                    className="w-full"
                  >
                    清空画布
                  </Button>
                )}
              </div>
            </div>

            {/* 图标列表 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">图标列表 ({icons.length})</h2>
              {icons.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">暂无图标,请添加图标到画布</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {icons.map((icon, index) => (
                    <div
                      key={icon.id}
                      onClick={() => setSelectedIconId(icon.id)}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        selectedIconId === icon.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center">
                            {renderIconComponent({ ...icon, size: 24 })}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{icon.name}</p>
                            <p className="text-xs text-gray-500">{icon.size}px • {icon.source}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              moveIconUp(icon.id);
                            }}
                            disabled={index === icons.length - 1}
                            className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                            title="上移"
                          >
                            <MoveUp size={16} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              moveIconDown(icon.id);
                            }}
                            disabled={index === 0}
                            className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                            title="下移"
                          >
                            <MoveDown size={16} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteIcon(icon.id);
                            }}
                            className="p-1 hover:bg-red-100 rounded text-red-600"
                            title="删除"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 右侧：画布和图标配置 */}
          <div className="lg:col-span-1 space-y-6">
            {/* 选中图标的配置 */}
            {selectedIcon && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">图标配置</h2>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="icon-x">位置 X: {selectedIcon.x}%</Label>
                    <input
                      id="icon-x"
                      type="range"
                      min="0"
                      max="100"
                      value={selectedIcon.x}
                      onChange={(e) => updateSelectedIcon({ x: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <Label htmlFor="icon-y">位置 Y: {selectedIcon.y}%</Label>
                    <input
                      id="icon-y"
                      type="range"
                      min="0"
                      max="100"
                      value={selectedIcon.y}
                      onChange={(e) => updateSelectedIcon({ y: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <Label htmlFor="icon-size">大小: {selectedIcon.size}px</Label>
                    <input
                      id="icon-size"
                      type="range"
                      min="16"
                      max="256"
                      value={selectedIcon.size}
                      onChange={(e) => updateSelectedIcon({ size: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <Label htmlFor="icon-rotation">旋转: {selectedIcon.rotation}°</Label>
                    <input
                      id="icon-rotation"
                      type="range"
                      min="0"
                      max="360"
                      value={selectedIcon.rotation}
                      onChange={(e) => updateSelectedIcon({ rotation: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label htmlFor="icon-color">颜色</Label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedIcon.multiColor}
                          onChange={(e) => updateSelectedIcon({ multiColor: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm">多色</span>
                      </label>
                    </div>
                    {!selectedIcon.multiColor && (
                      <div className="flex gap-2">
                        <input
                          id="icon-color"
                          type="color"
                          value={selectedIcon.color}
                          onChange={(e) => updateSelectedIcon({ color: e.target.value })}
                          className="h-10 w-20"
                        />
                        <Input
                          type="text"
                          value={selectedIcon.color}
                          onChange={(e) => updateSelectedIcon({ color: e.target.value })}
                          className="flex-1"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 画布配置 */}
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
